<?php

namespace Tests\Feature;

use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentReport;
use App\Models\PaymentType;
use App\Models\ReportLog;
use App\Models\StudyProgram;
use App\Models\User;
use App\Services\FraudDetectorService;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use LogicException;
use Tests\TestCase;

class SipabuFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(DemoSeeder::class);
        PaymentChannel::query()->update(['account_number' => '0001234567', 'account_holder' => 'Rekening Pengujian']);
    }

    public function test_unsap_master_data_counts_and_faculty_pivot_rules(): void
    {
        $this->assertSame(6, Faculty::count());
        $this->assertSame(19, StudyProgram::count());
        $this->assertSame(24, PaymentType::count());
        $this->assertSame(16, PaymentChannel::count());

        $fti = Faculty::where('code', 'FTI')->firstOrFail();
        $fikes = Faculty::where('code', 'FIKES')->firstOrFail();
        $sksFti = PaymentType::with('faculties')->where('code', 'SKS_FTI')->firstOrFail();
        $ners = PaymentType::with('faculties')->where('code', 'NERS')->firstOrFail();

        $this->assertTrue($sksFti->isAllowedForFaculty($fti->id));
        $this->assertFalse($sksFti->isAllowedForFaculty($fikes->id));
        $this->assertTrue($ners->isAllowedForFaculty($fikes->id));
        $this->assertFalse($ners->isAllowedForFaculty($fti->id));
    }

    public function test_public_pages_and_login_load_cleanly(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('SIGAP — Sistem Pelaporan Bukti Pembayaran UNSAP', false);
        $this->get('/lapor')->assertOk();
        $this->get('/cek-status')->assertOk();
        $this->get('/login')->assertOk();
        $this->get('/halaman-tidak-ditemukan')->assertNotFound();
    }

    public function test_private_storage_has_no_generic_download_or_upload_routes(): void
    {
        $this->assertFalse(Route::has('storage.local'));
        $this->assertFalse(Route::has('storage.local.upload'));
        $this->get('/storage/slips/example.pdf')->assertNotFound();
    }

    public function test_https_response_sets_transport_and_permission_headers(): void
    {
        $this->get('https://localhost/')
            ->assertHeader('Strict-Transport-Security', 'max-age=31536000')
            ->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    }

    public function test_student_multi_item_submission_and_full_verification_lifecycle(): void
    {
        $fti = Faculty::where('code', 'FTI')->firstOrFail();
        $ifProdi = StudyProgram::where('code', 'IF')->firstOrFail();
        $channel = PaymentChannel::where('channel_type', 'digi')->firstOrFail();
        $upp = PaymentType::where('code', 'UPP_GANJIL')->firstOrFail();
        $sks = PaymentType::where('code', 'SKS_FTI')->firstOrFail();

        // 1. Reject cross-faculty restricted payment type (FIKES NERS under FTI)
        $ners = PaymentType::where('code', 'NERS')->firstOrFail();
        $this->post('/lapor', [
            'submission_key' => (string) Str::uuid(),
            'slip_total_amount' => 5000000,
            'identifier_type' => 'NIM',
            'faculty_id' => $fti->id,
            'study_program_id' => $ifProdi->id,
            'student_identifier' => '240660129999',
            'student_name' => 'Test Mahasiswa',
            'student_contact' => '081200001111',
            'payment_channel_id' => $channel->id,
            'payment_date' => now()->format('Y-m-d'),
            'reference_number' => 'BJB-TEST-001',
            'turnstile_token' => 'local-development',
            'slip_file' => UploadedFile::fake()->image('slip.jpg', 800, 600),
            'items' => [
                ['payment_type_id' => $ners->id, 'amount' => 5000000, 'notes' => ''],
            ],
        ])->assertSessionHasErrors('items.0.payment_type_id');

        // 2. Valid 2-item submission under FTI
        $resp = $this->post('/lapor', [
            'submission_key' => (string) Str::uuid(),
            'slip_total_amount' => 3150000,
            'identifier_type' => 'NIM',
            'faculty_id' => $fti->id,
            'study_program_id' => $ifProdi->id,
            'student_identifier' => '240660129999',
            'student_name' => 'Rizky Ramadhan',
            'student_contact' => '081200001111',
            'payment_channel_id' => $channel->id,
            'payment_date' => now()->format('Y-m-d'),
            'reference_number' => 'BJB-DIGI-TEST-9910',
            'report_code' => 'KODE-BUATAN-PELAPOR',
            'turnstile_token' => 'local-development',
            'slip_file' => UploadedFile::fake()->image('slip.jpg', 800, 600),
            'items' => [
                ['payment_type_id' => $upp->id, 'amount' => 2750000, 'notes' => 'Smt 5'],
                ['payment_type_id' => $sks->id, 'amount' => 400000, 'notes' => '4 SKS'],
            ],
        ]);

        $report = PaymentReport::where('reference_number', 'BJB-DIGI-TEST-9910')->firstOrFail();
        $resp->assertRedirect(route('lapor.success', ['report_code' => $report->report_code]));
        $periodCode = $report->academicPeriod()->value('code');
        $codePattern = sprintf('/^SIG-%s-[A-F0-9]{10}$/', preg_quote($periodCode, '/'));
        $this->assertMatchesRegularExpression($codePattern, $report->report_code);
        $this->assertNotSame('KODE-BUATAN-PELAPOR', $report->report_code);
        $this->assertSame(3150000, $report->total_amount);
        $this->assertSame('PENDING', $report->status);
        $this->assertSame(2, $report->items()->count());
        Storage::disk('local')->assertExists($report->slip_file_path);

        // 3. Verifier rejects report
        $verifier = User::where('email', 'rina@unsap.ac.id')->firstOrFail();
        $this->actingAs($verifier)->post("/verifikasi/{$report->id}/lock")->assertRedirect();
        $this->actingAs($verifier)
            ->post("/verifikasi/{$report->id}/reject", ['rejection_reason' => 'Foto slip BJB buram/silau', 'revision_count' => 0])
            ->assertRedirect();

        $report->refresh();
        $this->assertSame('REJECTED', $report->status);

        // 4. Student submits self-revision -> REVISED
        auth()->logout();
        $this->post("/revisi/{$report->report_code}", [
            'identifier_type' => 'NIM',
            'faculty_id' => $fti->id, 'study_program_id' => $ifProdi->id,
            'student_name' => 'Rizky Ramadhan', 'student_contact' => '081200001111',
            'payment_channel_id' => $channel->id, 'slip_total_amount' => 3150000,
            'items' => [['payment_type_id' => $upp->id, 'amount' => 2750000], ['payment_type_id' => $sks->id, 'amount' => 400000]],
            'student_identifier' => '240660129999',
            'reference_number' => 'BJB-DIGI-TEST-9910-REV',
            'payment_date' => now()->format('Y-m-d'),
            'revision_note' => 'Sudah foto ulang lebih terang',
            'slip_file' => UploadedFile::fake()->image('slip-clear.jpg', 900, 700),
        ])->assertRedirect();

        $report->refresh();
        $this->assertSame('REVISED', $report->status);
        $this->assertSame(1, $report->revision_count);

        // 5. Verifier approves -> VERIFIED & public verification proof accessible
        $this->actingAs($verifier)->post("/verifikasi/{$report->id}/lock")->assertRedirect();
        $this->actingAs($verifier)
            ->post("/verifikasi/{$report->id}/approve", ['bank_checked' => true, 'revision_count' => 1])
            ->assertRedirect();

        $report->refresh();
        $this->assertSame('VERIFIED', $report->status);

        auth()->logout();
        $this->post('/cek-status', ['code' => $report->report_code, 'identifier' => '240660129999'])->assertRedirect();
        $this->get("/bukti-verifikasi/{$report->report_code}/download")->assertOk();

        // 6. Super Admin overrides VERIFIED -> REJECTED
        $admin = User::where('email', 'admin@unsap.ac.id')->firstOrFail();
        $this->actingAs($admin)
            ->post("/verifikasi/{$report->id}/override", ['reason' => 'Rekonsiliasi rekening koran BJB tidak cocok'])
            ->assertRedirect();

        $report->refresh();
        $this->assertSame('REJECTED', $report->status);
        $this->assertDatabaseHas('report_logs', [
            'payment_report_id' => $report->id,
            'action' => 'OVERRIDDEN',
            'previous_status' => 'VERIFIED',
            'new_status' => 'REJECTED',
        ]);
    }

    public function test_three_layer_anti_fraud_detection_and_immutable_audit_log(): void
    {
        $fraudReport = PaymentReport::where('report_code', 'SPB-20261-849215')->firstOrFail();
        $flags = app(FraudDetectorService::class)->analyze($fraudReport);

        $this->assertCount(3, $flags);
        $this->assertSame(
            ['EXACT_FILE_MATCH', 'DUPLICATE_REFERENCE', 'DUPLICATE_PAYMENT_ITEM'],
            array_column($flags, 'code')
        );

        $log = ReportLog::firstOrFail();
        $this->expectException(LogicException::class);
        $log->delete();
    }

    public function test_rbac_enforcement_private_stream_excel_export_and_qr_svg(): void
    {
        $report = PaymentReport::firstOrFail();

        // Unauthenticated blocked
        $this->get('/verifikasi')->assertRedirect('/login');
        $this->get("/media/slip/{$report->id}")->assertRedirect('/login');
        $this->get('/export/excel')->assertRedirect('/login');

        // Verifier allowed on queue, dashboard, media, excel; forbidden on admin routes
        $verifier = User::where('email', 'rina@unsap.ac.id')->firstOrFail();
        $this->actingAs($verifier)->get('/verifikasi')->assertOk();
        $this->actingAs($verifier)->get('/dashboard')->assertOk();
        $this->actingAs($verifier)->get("/media/slip/{$report->id}")->assertOk();
        $this->actingAs($verifier)->get('/export/excel')->assertOk();
        $this->actingAs($verifier)->get('/export/preview')->assertOk()->assertJsonCount(3, 'sheets');

        $this->actingAs($verifier)->get('/admin/master-data')->assertForbidden();
        $this->actingAs($verifier)->get('/admin/users')->assertForbidden();
        $this->actingAs($verifier)->get('/admin/audit-logs')->assertForbidden();
        $this->actingAs($verifier)->get('/admin/qr-poster')->assertForbidden();

        // Super Admin allowed on all admin modules & QR SVG endpoint
        $admin = User::where('email', 'admin@unsap.ac.id')->firstOrFail();
        $this->actingAs($admin)->get('/admin/master-data')->assertOk();
        $this->actingAs($admin)->get('/admin/users')->assertOk();
        $this->actingAs($admin)->get('/admin/audit-logs')->assertOk();
        $this->actingAs($admin)->get('/admin/qr-poster')->assertOk();
        $this->actingAs($admin)->get('/admin/qr-poster/svg')
            ->assertOk()
            ->assertHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    }
}
