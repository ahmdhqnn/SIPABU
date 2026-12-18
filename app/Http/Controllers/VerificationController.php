<?php

namespace App\Http\Controllers;

use App\Exports\SipabuMultiSheetExport;
use App\Models\AcademicPeriod;
use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentReport;
use App\Models\PaymentType;
use App\Models\ReportLog;
use App\Models\StudyProgram;
use App\Services\FraudDetectorService;
use App\Services\SlipStorageService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class VerificationController extends Controller
{
    public function __construct(
        private readonly FraudDetectorService $fraudDetector,
        private readonly SlipStorageService $storageService,
    ) {}

    public function index(Request $request): Response
    {
        $filters = $this->extractFilters($request);
        $query = $this->filteredQuery($filters);
        $totalAmount = (int) (clone $query)->reorder()->sum('total_amount');
        $page = $query->paginate(25)->withQueryString();
        $reports = $page->getCollection();

        $selectedId = (int) $request->query('selected', 0);
        $selectedReport = $selectedId
            ? PaymentReport::with([
                'academicPeriod', 'faculty', 'studyProgram', 'paymentChannel',
                'verifier:id,name', 'locker:id,name', 'items.paymentType', 'logs',
            ])->find($selectedId)
            : null;

        if ($selectedReport && ! $request->boolean('unlocked') && in_array($selectedReport->status, ['PENDING', 'REVISED'], true)) {
            $this->acquireLockIfFree($selectedReport, $request->user()->id);
            $selectedReport->refresh()->loadMissing(['locker:id,name']);
        }

        return Inertia::render('Staff/Queue', [
            'filters' => $filters,
            'totalFilteredAmount' => $totalAmount,
            'pagination' => [
                'current_page' => $page->currentPage(), 'last_page' => $page->lastPage(),
                'total' => $page->total(), 'from' => $page->firstItem(), 'to' => $page->lastItem(),
                'prev_url' => $page->previousPageUrl(), 'next_url' => $page->nextPageUrl(),
            ],
            'reports' => $reports->map(fn (PaymentReport $r) => $this->serializeQueueRow($r, $request->user()->id))->values()->all(),
            'selectedReport' => $selectedReport ? $this->serializeInspectorReport($selectedReport, $request->user()->id) : null,
            'faculties' => Faculty::orderBy('id')->get(['id', 'code', 'name']),
            'studyPrograms' => StudyProgram::orderBy('faculty_id')->orderBy('id')->get(['id', 'faculty_id', 'name', 'degree']),
            'paymentTypes' => PaymentType::orderBy('id')->get(['id', 'name']),
            'channels' => PaymentChannel::orderBy('id')->get(['id', 'channel_name']),
        ]);
    }

    public function show(Request $request, PaymentReport $report): RedirectResponse
    {
        if (in_array($report->status, ['PENDING', 'REVISED'], true)) {
            $this->acquireLockIfFree($report, $request->user()->id);
        }

        return redirect()->route('verifikasi.index', [
            'status' => in_array($report->status, ['PENDING', 'REVISED'], true) ? 'ACTIVE' : 'ALL',
            'selected' => $report->id,
        ]);
    }

    public function acquireLock(Request $request, PaymentReport $report): RedirectResponse
    {
        DB::transaction(function () use ($report, $request) {
            $locked = PaymentReport::whereKey($report->id)->lockForUpdate()->firstOrFail();
            abort_unless(in_array($locked->status, ['PENDING', 'REVISED'], true), 409, 'Laporan sudah diproses.');
            abort_if($locked->isLockActive() && $locked->locked_by !== $request->user()->id, 409, 'Laporan sedang diperiksa petugas lain. Tunggu hingga kunci dilepas atau kedaluwarsa.');
            PaymentReport::where('locked_by', $request->user()->id)->whereKeyNot($locked->id)
                ->update(['locked_by' => null, 'locked_at' => null]);
            $locked->update([
                'locked_by' => $request->user()->id,
                'locked_at' => now(),
            ]);
        });

        return back()->with('success', "Laporan {$report->report_code} sedang Anda periksa. Waktu pemeriksaan tersedia selama 10 menit.");
    }

    public function releaseLock(Request $request, PaymentReport $report): RedirectResponse
    {
        DB::transaction(function () use ($report, $request) {
            $locked = PaymentReport::whereKey($report->id)->lockForUpdate()->firstOrFail();
            abort_if($locked->isLockActive() && $locked->locked_by !== $request->user()->id, 409, 'Hanya petugas yang memeriksa dapat melepas kunci aktif.');
            if ($locked->locked_by === $request->user()->id || ! $locked->isLockActive()) {
                $locked->update(['locked_by' => null, 'locked_at' => null]);
            }
        });

        // Keep the queue filters the officer was using.
        $previous = url()->previous();
        $query = [];
        if (parse_url($previous, PHP_URL_PATH) === '/verifikasi') {
            parse_str((string) parse_url($previous, PHP_URL_QUERY), $query);
        }

        return redirect()->route('verifikasi.index', [...$query, 'selected' => $report->id, 'unlocked' => 1])
            ->with('success', "Kunci pemeriksaan {$report->report_code} berhasil dilepas.");
    }

    public function approve(Request $request, PaymentReport $report): RedirectResponse
    {
        $request->validate([
            'bank_checked' => ['required', 'accepted'],
            'revision_count' => ['required', 'integer', 'min:0'],
        ], ['bank_checked.accepted' => 'Cocokkan bukti dengan mutasi bank sebelum menyetujui.']);
        $user = $request->user();

        $error = DB::transaction(function () use ($report, $user, $request) {
            $r = PaymentReport::whereKey($report->id)->lockForUpdate()->firstOrFail();
            if ($r->revision_count !== $request->integer('revision_count')) {
                return 'Laporan telah diperbaiki. Muat ulang dan periksa bukti terbaru.';
            }
            if (! in_array($r->status, ['PENDING', 'REVISED'], true)) {
                return 'Laporan ini sudah diproses sebelumnya.';
            }
            if (! $r->isLockActive() || $r->locked_by !== $user->id) {
                return 'Kunci pemeriksaan tidak aktif atau dimiliki petugas lain. Buka kembali laporan sebelum memutuskan.';
            }

            $prev = $r->status;
            $r->update([
                'status' => 'VERIFIED',
                'rejection_reason' => null,
                'verified_by' => $user->id,
                'verified_at' => now(),
                'locked_by' => null,
                'locked_at' => null,
            ]);

            ReportLog::create([
                'payment_report_id' => $r->id,
                'actor_type' => 'staff',
                'user_id' => $user->id,
                'actor_name' => $user->name,
                'action' => 'VERIFIED',
                'previous_status' => $prev,
                'new_status' => 'VERIFIED',
                'notes' => 'Disetujui setelah verifikasi slip & pencocokan mutasi rekening penerima.',
                'ip_address' => $request->ip(),
            ]);

            return null;
        });

        if ($error) {
            return back()->with('error', $error);
        }

        return back()->with('success', "Laporan {$report->report_code} disetujui dan berstatus Terverifikasi.");
    }

    public function reject(Request $request, PaymentReport $report): RedirectResponse
    {
        $validated = $request->validate([
            'rejection_reason' => ['required', 'string', 'min:5', 'max:1000'],
            'revision_count' => ['required', 'integer', 'min:0'],
        ], [
            'rejection_reason.required' => 'Jelaskan bagian yang perlu diperbaiki agar mahasiswa dapat memperbarui laporannya.',
        ]);

        $user = $request->user();

        $error = DB::transaction(function () use ($report, $validated, $user, $request) {
            $r = PaymentReport::whereKey($report->id)->lockForUpdate()->firstOrFail();
            if ($r->revision_count !== (int) $validated['revision_count']) {
                return 'Laporan telah diperbaiki. Muat ulang dan periksa bukti terbaru.';
            }
            if (! in_array($r->status, ['PENDING', 'REVISED'], true)) {
                return 'Laporan ini sudah diproses sebelumnya.';
            }
            if (! $r->isLockActive() || $r->locked_by !== $user->id) {
                return 'Kunci pemeriksaan tidak aktif atau dimiliki petugas lain. Buka kembali laporan sebelum memutuskan.';
            }

            $prev = $r->status;
            $r->update([
                'status' => 'REJECTED',
                'rejection_reason' => trim($validated['rejection_reason']),
                'verified_by' => $user->id,
                'verified_at' => now(),
                'locked_by' => null,
                'locked_at' => null,
            ]);

            ReportLog::create([
                'payment_report_id' => $r->id,
                'actor_type' => 'staff',
                'user_id' => $user->id,
                'actor_name' => $user->name,
                'action' => 'REJECTED',
                'previous_status' => $prev,
                'new_status' => 'REJECTED',
                'notes' => trim($validated['rejection_reason']),
                'ip_address' => $request->ip(),
            ]);

            return null;
        });

        if ($error) {
            return back()->with('error', $error);
        }

        return back()->with('warning', "Laporan {$report->report_code} memerlukan perbaikan. Mahasiswa dapat memperbaruinya melalui Cek Status.");
    }

    public function overrideStatus(Request $request, PaymentReport $report): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:8', 'max:1000'],
        ], [
            'reason.required' => 'Alasan audit override wajib diisi minimal 8 karakter.',
        ]);

        $user = $request->user();

        $error = DB::transaction(function () use ($report, $validated, $user, $request) {
            $r = PaymentReport::whereKey($report->id)->lockForUpdate()->firstOrFail();
            if ($r->status !== 'VERIFIED') {
                return 'Pembatalan persetujuan hanya berlaku untuk laporan berstatus Terverifikasi.';
            }

            $r->update([
                'status' => 'REJECTED',
                'rejection_reason' => 'Persetujuan dibatalkan: '.trim($validated['reason']),
                'verified_by' => $user->id,
                'verified_at' => now(),
                'locked_by' => null,
                'locked_at' => null,
            ]);

            ReportLog::create([
                'payment_report_id' => $r->id,
                'actor_type' => 'staff',
                'user_id' => $user->id,
                'actor_name' => $user->name,
                'action' => 'OVERRIDDEN',
                'previous_status' => 'VERIFIED',
                'new_status' => 'REJECTED',
                'notes' => trim($validated['reason']),
                'ip_address' => $request->ip(),
            ]);

            return null;
        });

        if ($error) {
            return back()->with('error', $error);
        }

        return back()->with('warning', "Persetujuan laporan {$report->report_code} dibatalkan. Statusnya kini Perlu Perbaikan dan perubahan tercatat di riwayat aktivitas.");
    }

    /**
     * Protected Private Slip Media Stream (PRD Section 7.5 & 8.1)
     */
    public function streamSlip(Request $request, PaymentReport $report): BinaryFileResponse
    {
        $path = $report->slip_file_path;
        $mime = $report->slip_file_mime;
        if ($request->filled('version')) {
            $request->validate(['version' => ['integer', 'min:1']]);
            $log = $report->logs()->findOrFail($request->integer('version'));
            $before = $log->metadata['before'] ?? null;
            abort_unless($before && isset($before['slip_file_path'], $before['slip_file_mime']), 404);
            $path = $before['slip_file_path'];
            $mime = $before['slip_file_mime'];
        }
        if (! $this->storageService->exists($path)) {
            abort(404, 'Bukti pembayaran tidak ditemukan. Hubungi pengelola aplikasi.');
        }

        return response()->file($this->storageService->absolutePath($path), [
            'Content-Type' => $mime ?: 'application/octet-stream',
            'Cache-Control' => 'private, no-store, max-age=0',
            'X-Content-Type-Options' => 'nosniff',
            'Content-Security-Policy' => "sandbox; default-src 'none'",
        ]);
    }

    /**
     * Export 3-Sheet Excel Workbook (.xlsx) honoring active filters (PRD Section 4.2)
     */
    public function exportExcel(Request $request): BinaryFileResponse
    {
        $filters = $this->extractFilters($request, 'ALL');
        $query = $this->filteredQuery($filters);
        abort_if((clone $query)->count() > 2000, 422, 'Ekspor dibatasi 2.000 slip per berkas. Persempit rentang tanggal atau filter terlebih dahulu.');
        $reports = $query->get();
        $period = AcademicPeriod::current();
        $filename = sprintf('SIGAP_UNSAP_Rekap_%s_%s.xlsx', $period?->code ?? 'SEMUA_PERIODE', now()->format('Y-m-d'));

        return Excel::download(new SipabuMultiSheetExport($reports), $filename);
    }

    public function exportPreview(Request $request): JsonResponse
    {
        $filters = $this->extractFilters($request, 'ALL');
        $query = $this->filteredQuery($filters);
        $count = (clone $query)->count();
        $reports = $query->limit(50)->get();
        $export = new SipabuMultiSheetExport($reports);

        $sheets = collect($export->sheets())->map(function ($sheet) {
            $headings = method_exists($sheet, 'headings') ? $sheet->headings() : null;
            $rows = $sheet->array();

            return [
                'name' => $sheet->title(),
                'headings' => $headings ?? ($rows[0] ?? []),
                'rows' => $headings ? $rows : array_slice($rows, 1),
            ];
        })->values()->all();

        return response()->json([
            'count' => $count,
            'preview_count' => $reports->count(),
            'sheets' => $sheets,
        ]);
    }

    private function acquireLockIfFree(PaymentReport $report, int $userId): void
    {
        DB::transaction(function () use ($report, $userId) {
            $r = PaymentReport::whereKey($report->id)->lockForUpdate()->first();
            if ($r && in_array($r->status, ['PENDING', 'REVISED'], true) && ! $r->isLockActive()) {
                PaymentReport::where('locked_by', $userId)->whereKeyNot($r->id)
                    ->update(['locked_by' => null, 'locked_at' => null]);
                $r->update([
                    'locked_by' => $userId,
                    'locked_at' => now(),
                ]);
            }
        });
    }

    private function extractFilters(Request $request, string $defaultStatus = 'ACTIVE'): array
    {
        $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['ACTIVE', 'ALL', 'PENDING', 'REVISED', 'VERIFIED', 'REJECTED'])],
            'faculty_id' => ['nullable', 'integer', 'exists:faculties,id'],
            'study_program_id' => ['nullable', 'integer', 'exists:study_programs,id'],
            'payment_type_id' => ['nullable', 'integer', 'exists:payment_types,id'],
            'payment_channel_id' => ['nullable', 'integer', 'exists:payment_channels,id'],
            'date_from' => ['nullable', 'date_format:Y-m-d'],
            'date_to' => ['nullable', 'date_format:Y-m-d', ...($request->filled('date_from') ? ['after_or_equal:date_from'] : [])],
        ]);

        return [
            'search' => trim((string) $request->query('search', '')),
            'status' => (string) $request->query('status', $defaultStatus),
            'faculty_id' => (string) $request->query('faculty_id', ''),
            'study_program_id' => (string) $request->query('study_program_id', ''),
            'payment_type_id' => (string) $request->query('payment_type_id', ''),
            'payment_channel_id' => (string) $request->query('payment_channel_id', ''),
            'date_from' => (string) $request->query('date_from', ''),
            'date_to' => (string) $request->query('date_to', ''),
        ];
    }

    private function filteredQuery(array $f): Builder
    {
        return PaymentReport::query()
            ->with([
                'academicPeriod', 'faculty', 'studyProgram', 'paymentChannel',
                'verifier:id,name', 'locker:id,name', 'items.paymentType',
            ])
            ->when($f['status'] === 'ACTIVE', fn (Builder $q) => $q->whereIn('status', ['PENDING', 'REVISED']))
            ->when(! in_array($f['status'], ['ALL', 'ACTIVE', ''], true), fn (Builder $q) => $q->where('status', $f['status']))
            ->when($f['faculty_id'] !== '', fn (Builder $q) => $q->where('faculty_id', (int) $f['faculty_id']))
            ->when($f['study_program_id'] !== '', fn (Builder $q) => $q->where('study_program_id', (int) $f['study_program_id']))
            ->when($f['payment_channel_id'] !== '', fn (Builder $q) => $q->where('payment_channel_id', (int) $f['payment_channel_id']))
            ->when($f['payment_type_id'] !== '', fn (Builder $q) => $q->whereHas('items', fn (Builder $iq) => $iq->where('payment_type_id', (int) $f['payment_type_id'])))
            ->when($f['date_from'] !== '', fn (Builder $q) => $q->whereDate('payment_date', '>=', $f['date_from']))
            ->when($f['date_to'] !== '', fn (Builder $q) => $q->whereDate('payment_date', '<=', $f['date_to']))
            ->when($f['search'] !== '', function (Builder $q) use ($f) {
                $like = '%'.$f['search'].'%';
                $q->where(function (Builder $sq) use ($like) {
                    $sq->where('report_code', 'like', $like)
                        ->orWhere('student_identifier', 'like', $like)
                        ->orWhere('student_name', 'like', $like)
                        ->orWhere('reference_number', 'like', $like);
                });
            })
            ->orderByRaw("CASE status WHEN 'REVISED' THEN 0 WHEN 'PENDING' THEN 1 WHEN 'REJECTED' THEN 2 ELSE 3 END")
            ->orderBy('id');
    }

    private function serializeQueueRow(PaymentReport $r, int $currentUserId): array
    {
        $flags = $this->fraudDetector->analyze($r);
        $lockActive = $r->isLockActive();

        return [
            'id' => $r->id,
            'report_code' => $r->report_code,
            'student_name' => $r->student_name,
            'student_identifier' => $r->student_identifier,
            'identifier_type' => $r->identifier_type,
            'faculty_code' => $r->faculty?->code,
            'study_program' => $r->studyProgram?->name,
            'channel_name' => $r->channel_snapshot['channel_name'] ?? $r->paymentChannel?->channel_name,
            'reference_number' => $r->reference_number,
            'payment_date' => $r->payment_date?->format('Y-m-d'),
            'total_amount' => (int) $r->total_amount,
            'items_count' => $r->items->count(),
            'status' => $r->status,
            'revision_count' => $r->revision_count,
            'fraud_count' => count($flags),
            'slip_url' => route('media.slip', ['report' => $r->id]),
            'lock' => [
                'locked' => $lockActive,
                'by_me' => $lockActive && $r->locked_by === $currentUserId,
                'staff_name' => $lockActive ? ($r->locker?->name ?? 'Petugas') : null,
                'expires_at_ms' => $r->lockExpiresAtTimestamp(),
            ],
        ];
    }

    private function serializeInspectorReport(PaymentReport $r, int $currentUserId): array
    {
        $r->loadMissing(['logs']);
        $lockActive = $r->isLockActive();

        return [
            ...$this->serializeQueueRow($r, $currentUserId),
            'academic_period' => $r->academicPeriod?->name,
            'academic_period_code' => $r->academicPeriod?->code,
            'channel_snapshot' => $r->channel_snapshot,
            'degree' => $r->studyProgram?->degree,
            'student_contact' => $r->student_contact,
            'slip_file_mime' => $r->slip_file_mime,
            'slip_file_size_kb' => max(1, (int) round($r->slip_file_size / 1024)),
            'slip_file_hash' => $r->slip_file_hash,
            'rejection_reason' => $r->rejection_reason,
            'verifier_name' => $r->verifier?->name,
            'verified_at' => $r->verified_at?->format('Y-m-d H:i'),
            'created_at' => $r->created_at?->format('Y-m-d H:i'),
            'fraud_flags' => $this->fraudDetector->analyze($r),
            'items' => $r->items->map(fn ($it) => [
                'id' => $it->id,
                'payment_type' => $it->paymentType?->name,
                'amount' => (int) $it->amount,
                'notes' => $it->notes,
            ])->values()->all(),
            'logs' => $r->logs->map(fn ($lg) => [
                'id' => $lg->id,
                'actor_name' => $lg->actor_name,
                'actor_type' => $lg->actor_type,
                'action' => $lg->action,
                'previous_status' => $lg->previous_status,
                'new_status' => $lg->new_status,
                'notes' => $lg->notes,
                'ip_address' => $lg->ip_address,
                'previous_version' => $lg->previousVersion(),
                'created_at' => $lg->created_at?->format('Y-m-d H:i:s'),
            ])->values()->all(),
            'lock' => [
                'locked' => $lockActive,
                'by_me' => $lockActive && $r->locked_by === $currentUserId,
                'staff_name' => $lockActive ? ($r->locker?->name ?? 'Petugas') : null,
                'expires_at_ms' => $r->lockExpiresAtTimestamp(),
            ],
        ];
    }
}
