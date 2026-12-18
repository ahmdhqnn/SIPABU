<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReportDataRequest;
use App\Models\AcademicPeriod;
use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentReport;
use App\Models\PaymentType;
use App\Models\ReportLog;
use App\Models\StudyProgram;
use App\Services\QrCodeService;
use App\Services\SlipStorageService;
use App\Services\SubmissionConfiguration;
use App\Services\TurnstileService;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Throwable;

class PublicPortalController extends Controller
{
    public function __construct(
        private readonly SlipStorageService $storageService,
        private readonly TurnstileService $turnstileService,
        private readonly QrCodeService $qrCodeService,
    ) {}

    public function home(): Response
    {
        return Inertia::render('Student/Home', [
            'channels' => PaymentChannel::reportable()->orderBy('bank_name')->orderBy('id')->get(),
            'stats' => [
                'activeQueue' => PaymentReport::whereIn('status', ['PENDING', 'REVISED'])->count(),
                'verifiedTotal' => PaymentReport::where('status', 'VERIFIED')->count(),
                'facultiesCount' => Faculty::where('is_active', true)->count(),
                'prodisCount' => StudyProgram::where('is_active', true)->whereHas('faculty', fn ($q) => $q->where('is_active', true))->count(),
                'paymentTypesCount' => PaymentType::where('is_active', true)->count(),
            ],
        ]);
    }

    public function createReport(Request $request): Response
    {
        $request->validate(['preset' => ['nullable', 'string', 'max:40']]);

        return Inertia::render('Student/ReportForm', [
            'preset' => $request->query('preset', 'ch_digi'),
            ...$this->formOptions(),
        ]);
    }

    public function storeReport(ReportDataRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $existing = PaymentReport::where('submission_key', $validated['submission_key'])->first();
        if ($existing) {
            abort_unless($existing->student_identifier === $validated['student_identifier'], 404);
            $this->grantAccess($request, $existing);

            return redirect()->route('lapor.success', ['report_code' => $existing->report_code]);
        }

        $period = AcademicPeriod::current();
        if (! $period || ! $period->is_open_for_submission || ! app(SubmissionConfiguration::class)->isReady()) {
            return back()->with('error', 'Pelaporan baru sedang ditutup oleh Bagian Keuangan. Anda tetap dapat memeriksa laporan sebelumnya.');
        }
        if (! $this->turnstileService->verify($validated['turnstile_token'], $request->ip())) {
            return back()->withErrors(['turnstile_token' => 'Verifikasi keamanan gagal atau kedaluwarsa. Silakan ulangi.']);
        }

        $storedFile = null;
        try {
            $storedFile = $this->storageService->store($request->file('slip_file'), $period->code);
            $report = DB::transaction(function () use ($validated, $period, $storedFile, $request) {
                $channel = PaymentChannel::reportable()->whereKey($validated['payment_channel_id'])->lockForUpdate()->firstOrFail();
                // This tracking code is issued by the system; clients cannot choose it.
                $reportCode = 'SIG-'.$period->code.'-'.strtoupper(bin2hex(random_bytes(5)));
                $report = PaymentReport::create([
                    ...collect($validated)->only([
                        'submission_key', 'identifier_type', 'faculty_id', 'study_program_id',
                        'student_identifier', 'student_name', 'student_contact', 'payment_channel_id',
                        'payment_date', 'reference_number',
                    ])->all(),
                    'report_code' => $reportCode,
                    'academic_period_id' => $period->id,
                    'channel_snapshot' => $channel->reportSnapshot(),
                    'total_amount' => (int) $validated['slip_total_amount'],
                    'slip_file_path' => $storedFile['path'],
                    'slip_file_mime' => $storedFile['mime'],
                    'slip_file_size' => $storedFile['size'],
                    'slip_file_hash' => $storedFile['hash'],
                    'status' => 'PENDING',
                ]);
                $report->items()->createMany($validated['items']);
                ReportLog::create([
                    'payment_report_id' => $report->id,
                    'actor_type' => 'student',
                    'actor_name' => $report->student_name,
                    'action' => 'SUBMITTED',
                    'new_status' => 'PENDING',
                    'notes' => 'Bukti pembayaran diterima dan menunggu pemeriksaan petugas.',
                    'ip_address' => $request->ip(),
                ]);

                return $report;
            });
        } catch (Throwable $error) {
            if ($storedFile) {
                Storage::disk('local')->delete($storedFile['path']);
            }
            if ($error instanceof UniqueConstraintViolationException) {
                $existing = PaymentReport::where('submission_key', $validated['submission_key'])->first();
                if ($existing && $existing->student_identifier === $validated['student_identifier']) {
                    $this->grantAccess($request, $existing);

                    return redirect()->route('lapor.success', ['report_code' => $existing->report_code]);
                }
            }
            report($error);

            return back()->withErrors(['slip_file' => 'Laporan belum tersimpan. Silakan kirim ulang dengan data yang sama.']);
        }

        $this->grantAccess($request, $report);

        return redirect()->route('lapor.success', ['report_code' => $report->report_code])
            ->with('success', 'Laporan diterima. SIGAP membuat Kode Lapor otomatis; simpan kode tersebut untuk memeriksa hasil verifikasi.');
    }

    public function reportSuccess(Request $request, string $reportCode): Response|RedirectResponse
    {
        $report = PaymentReport::with(['academicPeriod', 'faculty', 'studyProgram', 'paymentChannel', 'items.paymentType'])
            ->where('report_code', $reportCode)->firstOrFail();
        if (! $this->hasAccess($request, $report)) {
            return redirect()->route('cek-status.index', ['code' => $reportCode]);
        }

        return Inertia::render('Student/ReportSuccess', [
            'report' => $this->serializePublicReport($report),
            'qrSvg' => $this->qrCodeService->svg(route('cek-status.index', ['code' => $reportCode]), 160),
        ]);
    }

    public function trackStatus(Request $request): Response|RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['nullable', 'string', 'max:30'],
            'identifier' => ['nullable', 'string', 'max:30'],
        ]);
        $code = mb_strtoupper(trim($validated['code'] ?? ''));
        $identifier = trim($validated['identifier'] ?? '');
        $found = $code !== '' ? PaymentReport::with([
            'academicPeriod', 'faculty', 'studyProgram', 'paymentChannel',
            'verifier:id,name', 'items.paymentType', 'logs',
        ])->where('report_code', $code)->first() : null;
        $notFound = false;
        if ($identifier !== '') {
            if ($found && mb_strtolower($identifier) === mb_strtolower($found->student_identifier)) {
                $this->grantAccess($request, $found);

                return redirect()->route('cek-status.index', ['code' => $code]);
            }
            $notFound = true;
            $found = null;
        } elseif ($found && ! $this->hasAccess($request, $found)) {
            $found = null;
        }

        return Inertia::render('Student/TrackStatus', [
            'query' => ['code' => $code, 'identifier' => ''],
            'report' => $found ? $this->serializePublicReport($found, true) : null,
            'notFound' => $notFound,
            ...($found?->status === 'REJECTED' ? $this->formOptions() : []),
        ]);
    }

    public function reviseReport(ReportDataRequest $request, string $reportCode): RedirectResponse
    {
        $validated = $request->validated();
        $report = PaymentReport::with('academicPeriod')->where('report_code', $reportCode)
            ->whereRaw('LOWER(student_identifier) = ?', [mb_strtolower($validated['student_identifier'])])->firstOrFail();
        $newFile = null;
        try {
            if ($request->hasFile('slip_file')) {
                $newFile = $this->storageService->store($request->file('slip_file'), $report->academicPeriod->code);
            }
            DB::transaction(function () use ($report, $validated, $newFile, $request) {
                $locked = PaymentReport::whereKey($report->id)->lockForUpdate()->firstOrFail();
                abort_unless($locked->status === 'REJECTED', 409, 'Laporan ini sudah dikirim ulang atau diproses. Muat ulang status.');
                abort_if($locked->revision_count >= PaymentReport::MAX_REVISIONS, 409, 'Batas tiga revisi tercapai. Hubungi Bagian Keuangan.');
                $channel = PaymentChannel::reportable()->whereKey($validated['payment_channel_id'])->lockForUpdate()->firstOrFail();
                // Keep the old slip and item snapshot for financial audit.
                $before = $locked->toArray();
                unset($before['submission_key']);
                $before['items'] = $locked->items()->with('paymentType:id,name')->get()->toArray();
                $locked->update([
                    ...collect($validated)->only([
                        'identifier_type', 'faculty_id', 'study_program_id', 'student_name', 'student_contact',
                        'payment_channel_id', 'payment_date', 'reference_number',
                    ])->all(),
                    'student_identifier' => $validated['corrected_identifier'] ?? $locked->student_identifier,
                    'channel_snapshot' => $channel->reportSnapshot(),
                    'total_amount' => (int) $validated['slip_total_amount'],
                    ...($newFile ? [
                        'slip_file_path' => $newFile['path'], 'slip_file_mime' => $newFile['mime'],
                        'slip_file_size' => $newFile['size'], 'slip_file_hash' => $newFile['hash'],
                    ] : []),
                    'status' => 'REVISED', 'rejection_reason' => null,
                    'revision_count' => $locked->revision_count + 1,
                    'verified_by' => null, 'verified_at' => null, 'locked_by' => null, 'locked_at' => null,
                ]);
                $locked->items()->delete();
                $locked->items()->createMany($validated['items']);
                ReportLog::create([
                    'payment_report_id' => $locked->id, 'actor_type' => 'student',
                    'actor_name' => $locked->student_name, 'action' => 'REVISED',
                    'previous_status' => 'REJECTED', 'new_status' => 'REVISED',
                    'notes' => $validated['revision_note'] ?? 'Mahasiswa memperbaiki laporan.',
                    'metadata' => ['before' => $before],
                    'ip_address' => $request->ip(),
                ]);
            });
        } catch (Throwable $error) {
            if ($newFile) {
                Storage::disk('local')->delete($newFile['path']);
            }
            if ($error instanceof HttpExceptionInterface) {
                return back()->with('error', $error->getMessage());
            }
            report($error);

            return back()->withErrors(['slip_file' => 'Revisi belum tersimpan. Silakan kirim ulang.']);
        }
        $this->grantAccess($request, $report);

        return redirect()->route('cek-status.index', ['code' => $reportCode])
            ->with('success', 'Perbaikan diterima dan menunggu pemeriksaan ulang petugas.');
    }

    public function downloadVerificationProof(Request $request, string $reportCode): Response
    {
        $report = PaymentReport::with([
            'academicPeriod', 'faculty', 'studyProgram', 'paymentChannel', 'verifier:id,name', 'items.paymentType',
        ])->where('report_code', $reportCode)->firstOrFail();
        $staff = $request->user()?->is_active && $request->user()->isVerifier();
        abort_unless($staff || $this->hasAccess($request, $report), 403, 'Periksa status dengan kode lapor dan NIM / nomor PMB terlebih dahulu.');
        abort_unless($report->status === 'VERIFIED', 403, 'Bukti verifikasi tersedia setelah laporan disetujui petugas.');

        return Inertia::render('Student/VerificationCertificate', [
            'report' => $this->serializePublicReport($report),
            'qrSvg' => $this->qrCodeService->svg(route('cek-status.index', ['code' => $reportCode]), 156),
        ]);
    }

    private function grantAccess(Request $request, PaymentReport $report): void
    {
        $access = array_filter($request->session()->get('report_access', []), fn ($expires) => $expires > now()->timestamp);
        $access[$report->id] = now()->addMinutes(30)->timestamp;
        $request->session()->put('report_access', array_slice($access, -20, null, true));
    }

    private function hasAccess(Request $request, PaymentReport $report): bool
    {
        return ($request->session()->get('report_access', [])[$report->id] ?? 0) > now()->timestamp;
    }

    private function formOptions(): array
    {
        return [
            'faculties' => Faculty::where('is_active', true)->orderBy('id')->get(),
            'studyPrograms' => StudyProgram::where('is_active', true)->whereHas('faculty', fn ($q) => $q->where('is_active', true))->orderBy('faculty_id')->orderBy('id')->get(),
            'channels' => PaymentChannel::reportable()->orderBy('bank_name')->orderBy('id')->get(),
            'paymentTypes' => PaymentType::with('faculties:id')->where('is_active', true)->orderBy('id')->get()->map(fn (PaymentType $type) => [
                ...$type->only(['id', 'code', 'name', 'allow_registration_number', 'requires_notes', 'semester_rule', 'note_hint']),
                'faculty_ids' => $type->faculties->pluck('id')->all(),
            ]),
        ];
    }

    private function serializePublicReport(PaymentReport $r, bool $includeLogs = false): array
    {
        $data = [
            'id' => $r->id,
            'faculty_id' => $r->faculty_id,
            'study_program_id' => $r->study_program_id,
            'payment_channel_id' => $r->payment_channel_id,
            'report_code' => $r->report_code,
            'academic_period' => $r->academicPeriod?->name,
            'academic_period_code' => $r->academicPeriod?->code,
            'faculty_code' => $r->faculty?->code,
            'faculty_name' => $r->faculty?->name,
            'study_program' => $r->studyProgram?->name,
            'degree' => $r->studyProgram?->degree,
            'channel_name' => $r->channel_snapshot['channel_name'] ?? $r->paymentChannel?->channel_name,
            'identifier_type' => $r->identifier_type,
            'student_identifier' => $r->student_identifier,
            'student_name' => $r->student_name,
            'student_contact' => $r->student_contact,
            'reference_number' => $r->reference_number,
            'payment_date' => $r->payment_date?->format('Y-m-d'),
            'total_amount' => (int) $r->total_amount,
            'slip_file_size_kb' => max(1, (int) round($r->slip_file_size / 1024)),
            'status' => $r->status,
            'rejection_reason' => $r->rejection_reason,
            'revision_count' => $r->revision_count,
            'max_revisions' => PaymentReport::MAX_REVISIONS,
            'verifier_name' => $r->verifier?->name,
            'verified_at' => $r->verified_at?->format('Y-m-d H:i'),
            'created_at' => $r->created_at?->format('Y-m-d H:i'),
            'items' => $r->items->map(fn ($it) => [
                'id' => $it->id,
                'payment_type_id' => $it->payment_type_id,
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
                'notes' => in_array($lg->action, ['REJECTED', 'OVERRIDDEN'], true) ? $lg->notes : null,
                'created_at' => $lg->created_at?->format('Y-m-d H:i:s'),
            ])->values()->all();
        }

        return $data;
    }
}
