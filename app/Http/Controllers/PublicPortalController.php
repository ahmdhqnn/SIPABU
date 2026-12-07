<?php

namespace App\Http\Controllers;

use App\Models\AcademicPeriod;
use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentReport;
use App\Models\PaymentReportItem;
use App\Models\PaymentType;
use App\Models\ReportLog;
use App\Models\StudyProgram;
use App\Services\FraudDetectorService;
use App\Services\QrCodeService;
use App\Services\SlipStorageService;
use App\Services\TurnstileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PublicPortalController extends Controller
{
    public function __construct(
        private readonly SlipStorageService $storageService,
        private readonly FraudDetectorService $fraudDetector,
        private readonly TurnstileService $turnstileService,
        private readonly QrCodeService $qrCodeService,
    ) {}

    public function home(): Response
    {
        $activePeriod = AcademicPeriod::current();

        return Inertia::render('Student/Home', [
            'channels' => PaymentChannel::where('is_active', true)->orderBy('id')->get(),
            'stats' => [
                'activeQueue' => PaymentReport::whereIn('status', ['PENDING', 'REVISED'])->count(),
                'verifiedTotal' => PaymentReport::where('status', 'VERIFIED')->count(),
                'facultiesCount' => Faculty::where('is_active', true)->count(),
                'prodisCount' => StudyProgram::where('is_active', true)->count(),
                'paymentTypesCount' => PaymentType::where('is_active', true)->count(),
            ],
            'activePeriod' => $activePeriod,
        ]);
    }

    public function createReport(Request $request): Response
    {
        return Inertia::render('Student/ReportForm', [
            'preset' => $request->query('preset', 'ch_digi'),
            'faculties' => Faculty::where('is_active', true)->orderBy('id')->get(),
            'studyPrograms' => StudyProgram::where('is_active', true)->orderBy('faculty_id')->orderBy('id')->get(),
            'paymentTypes' => PaymentType::with('faculties:id')
                ->where('is_active', true)
                ->orderBy('id')
                ->get()
                ->map(fn (PaymentType $pt) => [
                    'id' => $pt->id,
                    'code' => $pt->code,
                    'name' => $pt->name,
                    'allow_registration_number' => $pt->allow_registration_number,
                    'requires_notes' => $pt->requires_notes,
                    'semester_rule' => $pt->semester_rule,
                    'note_hint' => $pt->note_hint,
                    'faculty_ids' => $pt->faculties->pluck('id')->values()->all(),
                ]),
            'channels' => PaymentChannel::where('is_active', true)->orderBy('id')->get(),
        ]);
    }

    public function storeReport(Request $request): RedirectResponse
    {
        $period = AcademicPeriod::current();
        if (! $period || ! $period->is_open_for_submission) {
            return back()->with('error', 'Formulir pelaporan sedang ditutup sementara oleh Bagian Keuangan UNSAP.');
        }

        $validated = $request->validate([
            'identifier_type' => ['required', Rule::in(['NIM', 'PMB'])],
            'faculty_id' => ['required', 'integer', 'exists:faculties,id'],
            'study_program_id' => ['required', 'integer', 'exists:study_programs,id'],
            'student_identifier' => ['required', 'string', 'max:30'],
            'student_name' => ['required', 'string', 'max:150'],
            'student_contact' => ['required', 'string', 'max:100'],
            'payment_channel_id' => ['required', 'integer', 'exists:payment_channels,id'],
            'payment_date' => ['required', 'date', 'before_or_equal:today'],
            'reference_number' => ['required', 'string', 'max:100'],
            'slip_file' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
            'turnstile_token' => ['required', 'string'],
            'items' => ['required', 'array', 'min:1', 'max:10'],
            'items.*.payment_type_id' => ['required', 'integer', 'exists:payment_types,id'],
            'items.*.amount' => ['required', 'integer', 'min:1000', 'max:500000000'],
            'items.*.notes' => ['nullable', 'string', 'max:255'],
        ], [
            'slip_file.required' => 'Foto atau PDF bukti slip Bank BJB wajib diunggah.',
            'slip_file.max' => 'Ukuran berkas maksimal 2 MB.',
            'items.required' => 'Minimal 1 rincian jenis pembayaran harus diisi.',
        ]);

        if (! $this->turnstileService->verify($validated['turnstile_token'], $request->ip())) {
            return back()->withErrors(['turnstile_token' => 'Verifikasi Cloudflare Turnstile gagal. Silakan coba lagi.']);
        }

        // Verify Study Program belongs to selected Faculty
        $prodi = StudyProgram::where('id', $validated['study_program_id'])
            ->where('faculty_id', $validated['faculty_id'])
            ->first();
        if (! $prodi) {
            return back()->withErrors(['study_program_id' => 'Program Studi tidak sesuai dengan Fakultas yang dipilih.']);
        }

        // Verify every payment type is allowed for selected Faculty & check mandatory notes
        $typeModels = PaymentType::with('faculties:id')
            ->whereIn('id', collect($validated['items'])->pluck('payment_type_id'))
            ->get()
            ->keyBy('id');

        foreach ($validated['items'] as $idx => $item) {
            $pt = $typeModels->get((int) $item['payment_type_id']);
            if (! $pt || ! $pt->is_active) {
                return back()->withErrors(["items.{$idx}.payment_type_id" => 'Jenis pembayaran tidak aktif.']);
            }
            if (! $pt->isAllowedForFaculty((int) $validated['faculty_id'])) {
                return back()->withErrors(["items.{$idx}.payment_type_id" => "{$pt->name} tidak berlaku untuk Fakultas terpilih."]);
            }
            if ($pt->requires_notes && trim((string) ($item['notes'] ?? '')) === '') {
                return back()->withErrors(["items.{$idx}.notes" => "Kolom keterangan wajib diisi untuk {$pt->name}."]);
            }
        }

        try {
            $storedFile = $this->storageService->store($request->file('slip_file'), $period->code);
        } catch (\InvalidArgumentException $e) {
            return back()->withErrors(['slip_file' => $e->getMessage()]);
        }

        $report = DB::transaction(function () use ($validated, $period, $storedFile, $request) {
            $totalAmount = collect($validated['items'])->sum(fn ($it) => (int) $it['amount']);

            do {
                $reportCode = sprintf('SPB-%s-%06d', $period->code, random_int(100000, 999999));
            } while (PaymentReport::withTrashed()->where('report_code', $reportCode)->exists());

            $report = PaymentReport::create([
                'report_code' => $reportCode,
                'academic_period_id' => $period->id,
                'faculty_id' => $validated['faculty_id'],
                'study_program_id' => $validated['study_program_id'],
                'payment_channel_id' => $validated['payment_channel_id'],
                'identifier_type' => $validated['identifier_type'],
                'student_identifier' => trim($validated['student_identifier']),
                'student_name' => trim($validated['student_name']),
                'student_contact' => trim($validated['student_contact']),
                'reference_number' => trim($validated['reference_number']),
                'payment_date' => $validated['payment_date'],
                'total_amount' => $totalAmount,
                'slip_file_path' => $storedFile['path'],
                'slip_file_mime' => $storedFile['mime'],
                'slip_file_size' => $storedFile['size'],
                'slip_file_hash' => $storedFile['hash'],
                'status' => 'PENDING',
                'revision_count' => 0,
            ]);

            foreach ($validated['items'] as $item) {
                PaymentReportItem::create([
                    'payment_report_id' => $report->id,
                    'payment_type_id' => (int) $item['payment_type_id'],
                    'amount' => (int) $item['amount'],
                    'notes' => trim((string) ($item['notes'] ?? '')) ?: null,
                ]);
            }

            $fraudFlags = $this->fraudDetector->analyze($report);
            ReportLog::create([
                'payment_report_id' => $report->id,
                'actor_type' => count($fraudFlags) > 0 ? 'system' : 'student',
                'user_id' => null,
                'actor_name' => count($fraudFlags) > 0 ? "{$report->student_name} (+Anti-Fraud)" : $report->student_name,
                'action' => 'SUBMITTED',
                'previous_status' => null,
                'new_status' => 'PENDING',
                'notes' => count($fraudFlags) > 0
                    ? 'Laporan diterima dengan '.count($fraudFlags).' peringatan Anti-Fraud.'
                    : 'Laporan '.count($validated['items']).' item (Rp '.number_format($totalAmount, 0, ',', '.').') diterima di Private Storage.',
                'ip_address' => $request->ip(),
            ]);

            return $report;
        });

        return redirect()->route('lapor.success', ['report_code' => $report->report_code])
            ->with('success', "Laporan pembayaran berhasil diterima. Kode Lapor: {$report->report_code}");
    }

    public function reportSuccess(string $reportCode): Response
    {
        $report = PaymentReport::with([
            'academicPeriod', 'faculty', 'studyProgram', 'paymentChannel', 'items.paymentType',
        ])->where('report_code', $reportCode)->firstOrFail();

        $verifyUrl = route('cek-status.index', ['code' => $report->report_code, 'identifier' => $report->student_identifier]);

        return Inertia::render('Student/ReportSuccess', [
            'report' => $this->serializePublicReport($report),
            'qrSvg' => $this->qrCodeService->svg($verifyUrl, 160),
        ]);
    }

    public function trackStatus(Request $request): Response
    {
        $code = trim((string) $request->input('code', ''));
        $identifier = trim((string) $request->input('identifier', ''));
        $report = null;
        $notFound = false;
        $qrSvg = null;

        if ($code !== '' && $identifier !== '') {
            $found = PaymentReport::with([
                'academicPeriod', 'faculty', 'studyProgram', 'paymentChannel',
                'verifier:id,name', 'items.paymentType', 'logs',
            ])
                ->whereRaw('UPPER(report_code) = ?', [mb_strtoupper($code)])
                ->whereRaw('LOWER(TRIM(student_identifier)) = ?', [mb_strtolower($identifier)])
                ->first();

            if ($found) {
                $report = $this->serializePublicReport($found, true);
                if ($found->status === 'VERIFIED') {
                    $qrSvg = $this->qrCodeService->svg(
                        route('bukti.download', ['report_code' => $found->report_code, 'identifier' => $found->student_identifier]),
                        140
                    );
                }
            } else {
                $notFound = true;
            }
        }

        // Demo shortcuts only in local environment for easy testing
        $demoTickets = app()->isLocal()
            ? PaymentReport::orderByDesc('id')->limit(6)->get(['report_code', 'student_identifier', 'student_name', 'status', 'total_amount'])
            : [];

        return Inertia::render('Student/TrackStatus', [
            'query' => ['code' => $code, 'identifier' => $identifier],
            'report' => $report,
            'qrSvg' => $qrSvg,
            'notFound' => $notFound,
            'demoTickets' => $demoTickets,
        ]);
    }

    public function reviseReport(Request $request, string $reportCode): RedirectResponse
    {
        $validated = $request->validate([
            'student_identifier' => ['required', 'string', 'max:30'],
            'reference_number' => ['required', 'string', 'max:100'],
            'payment_date' => ['required', 'date', 'before_or_equal:today'],
            'revision_note' => ['nullable', 'string', 'max:255'],
            'slip_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ]);

        $report = PaymentReport::with('academicPeriod')
            ->where('report_code', $reportCode)
            ->whereRaw('LOWER(TRIM(student_identifier)) = ?', [mb_strtolower(trim($validated['student_identifier']))])
            ->firstOrFail();

        if ($report->status !== 'REJECTED') {
            return back()->with('error', 'Hanya laporan berstatus DITOLAK yang dapat direvisi.');
        }

        if ($report->revision_count >= PaymentReport::MAX_REVISIONS) {
            return back()->with('error', 'Batas maksimal 3 kali revisi mandiri telah tercapai. Silakan hubungi Loket Keuangan UNSAP.');
        }

        $newFile = null;
        if ($request->hasFile('slip_file')) {
            try {
                $newFile = $this->storageService->store($request->file('slip_file'), $report->academicPeriod?->code ?? '20261');
            } catch (\InvalidArgumentException $e) {
                return back()->withErrors(['slip_file' => $e->getMessage()]);
            }
        }

        DB::transaction(function () use ($report, $validated, $newFile, $request) {
            $update = [
                'reference_number' => trim($validated['reference_number']),
                'payment_date' => $validated['payment_date'],
                'status' => 'REVISED',
                'rejection_reason' => null,
                'revision_count' => $report->revision_count + 1,
                'locked_by' => null,
                'locked_at' => null,
            ];

            if ($newFile) {
                $update['slip_file_path'] = $newFile['path'];
                $update['slip_file_mime'] = $newFile['mime'];
                $update['slip_file_size'] = $newFile['size'];
                $update['slip_file_hash'] = $newFile['hash'];
            }

            $report->update($update);

            ReportLog::create([
                'payment_report_id' => $report->id,
                'actor_type' => 'student',
                'user_id' => null,
                'actor_name' => $report->student_name,
                'action' => 'REVISED',
                'previous_status' => 'REJECTED',
                'new_status' => 'REVISED',
                'notes' => "Revisi ke-{$report->revision_count}: ".($validated['revision_note'] ?: 'Perbaikan data & unggah ulang slip.'),
                'ip_address' => $request->ip(),
            ]);
        });

        return redirect()->route('cek-status.index', [
            'code' => $report->report_code,
            'identifier' => $report->student_identifier,
        ])->with('success', "Revisi ke-{$report->revision_count} berhasil dikirim dan masuk antrean prioritas petugas.");
    }

    public function downloadVerificationProof(Request $request, string $reportCode): Response
    {
        $report = PaymentReport::with([
            'academicPeriod', 'faculty', 'studyProgram', 'paymentChannel', 'verifier:id,name', 'items.paymentType',
        ])->where('report_code', $reportCode)->firstOrFail();

        if ($report->status !== 'VERIFIED') {
            abort(403, 'Bukti Verifikasi Digital hanya tersedia untuk laporan berstatus TERVERIFIKASI.');
        }

        // Require matching student identifier for public access (authenticated staff bypass)
        if (! $request->user()) {
            $identifier = trim((string) $request->query('identifier', ''));
            if (mb_strtolower($identifier) !== mb_strtolower(trim($report->student_identifier))) {
                abort(403, 'Akses ditolak. Sertakan NIM / No. Pendaftaran yang valid.');
            }
        }

        $qrSvg = $this->qrCodeService->svg(
            route('cek-status.index', ['code' => $report->report_code, 'identifier' => $report->student_identifier]),
            156
        );

        return Inertia::render('Student/VerificationCertificate', [
            'report' => $this->serializePublicReport($report),
            'qrSvg' => $qrSvg,
        ]);
    }

    private function serializePublicReport(PaymentReport $r, bool $includeLogs = false): array
    {
        $data = [
            'id' => $r->id,
            'report_code' => $r->report_code,
            'academic_period' => $r->academicPeriod?->name,
            'academic_period_code' => $r->academicPeriod?->code,
            'faculty_code' => $r->faculty?->code,
            'faculty_name' => $r->faculty?->name,
            'study_program' => $r->studyProgram?->name,
            'degree' => $r->studyProgram?->degree,
            'channel_name' => $r->paymentChannel?->channel_name,
            'identifier_type' => $r->identifier_type,
            'student_identifier' => $r->student_identifier,
            'student_name' => $r->student_name,
            'student_contact' => $r->student_contact,
            'reference_number' => $r->reference_number,
            'payment_date' => $r->payment_date?->format('Y-m-d'),
            'total_amount' => (int) $r->total_amount,
            'slip_file_size_kb' => max(1, (int) round($r->slip_file_size / 1024)),
            'slip_file_hash' => $r->slip_file_hash,
            'status' => $r->status,
            'rejection_reason' => $r->rejection_reason,
            'revision_count' => $r->revision_count,
            'max_revisions' => PaymentReport::MAX_REVISIONS,
            'verifier_name' => $r->verifier?->name,
            'verified_at' => $r->verified_at?->format('Y-m-d H:i'),
            'created_at' => $r->created_at?->format('Y-m-d H:i'),
            'items' => $r->items->map(fn ($it) => [
                'id' => $it->id,
                'payment_type' => $it->paymentType?->name,
                'amount' => (int) $it->amount,
                'notes' => $it->notes,
            ])->values()->all(),
        ];

        if ($includeLogs) {
            $data['logs'] = $r->logs->map(fn ($lg) => [
                'id' => $lg->id,
                'actor_name' => $lg->actor_name,
                'actor_type' => $lg->actor_type,
                'action' => $lg->action,
                'previous_status' => $lg->previous_status,
                'new_status' => $lg->new_status,
                'notes' => $lg->notes,
                'created_at' => $lg->created_at?->format('Y-m-d H:i:s'),
            ])->values()->all();
        }

        return $data;
    }
}
