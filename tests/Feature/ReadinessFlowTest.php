<?php

namespace Tests\Feature;

use App\Models\AcademicPeriod;
use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentReport;
use App\Models\PaymentType;
use App\Models\ReportLog;
use App\Models\StudyProgram;
use App\Models\User;
use App\Services\FraudDetectorService;
use App\Services\SlipStorageService;
use App\Services\TurnstileService;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Tests\TestCase;

class ReadinessFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
        AcademicPeriod::where('code', '20261')->update(['is_active' => true, 'is_open_for_submission' => true]);
        PaymentChannel::query()->update(['account_number' => '0001234567', 'account_holder' => 'Rekening Pengujian']);
    }

    public function test_opening_queue_does_not_select_or_lock_a_report(): void
    {
        $report = $this->submit();
        $this->actingAs($this->staff())->get('/verifikasi')
            ->assertInertia(fn (Assert $page) => $page->component('Staff/Queue')->where('selectedReport', null));
        $this->assertNull($report->fresh()->locked_by);
    }

    private function payload(array $overrides = []): array
    {
        return array_replace([
            'submission_key' => (string) Str::uuid(), 'identifier_type' => 'NIM',
            'faculty_id' => Faculty::where('code', 'FTI')->value('id'),
            'study_program_id' => StudyProgram::where('code', 'IF')->value('id'),
            'student_identifier' => '001234567890123456', 'student_name' => 'Mahasiswa Uji',
            'student_contact' => '081200001111', 'payment_channel_id' => PaymentChannel::first()->id,
            'payment_date' => today()->format('Y-m-d'), 'reference_number' => 'REF-'.Str::random(12),
            'slip_total_amount' => 100000, 'turnstile_token' => 'local-development',
            'slip_file' => UploadedFile::fake()->image('slip.jpg'),
            'items' => [['payment_type_id' => PaymentType::where('code', 'UPP_GANJIL')->value('id'), 'amount' => 100000]],
        ], $overrides);
    }

    private function submit(array $overrides = []): PaymentReport
    {
        $data = $this->payload($overrides);
        $this->post('/lapor', $data)->assertSessionHasNoErrors()->assertRedirect();

        return PaymentReport::where('submission_key', $data['submission_key'])->firstOrFail();
    }

    private function staff(string $role = 'verifier'): User
    {
        return User::factory()->create(['role' => $role, 'is_active' => true]);
    }

    public function test_both_destination_banks_accept_every_supported_method(): void
    {
        $channels = PaymentChannel::where('is_active', true)->get();
        $this->assertCount(8, $channels);
        foreach ($channels as $channel) {
            $report = $this->submit(['payment_channel_id' => $channel->id, 'student_identifier' => 'BANK-TEST-'.$channel->id]);
            $this->assertSame($channel->id, $report->payment_channel_id);
            $this->assertContains($channel->bank_name, ['Bank BJB', 'Bank BNI']);
        }
    }

    public function test_unsupported_destination_and_inactive_channel_are_rejected(): void
    {
        $channel = PaymentChannel::create(['bank_name' => 'Bank Lain', 'channel_name' => 'Tujuan tidak diizinkan', 'channel_type' => 'transfer', 'is_active' => true]);
        $this->post('/lapor', $this->payload(['payment_channel_id' => $channel->id]))->assertSessionHasErrors('payment_channel_id');
        $channel->update(['bank_name' => 'Bank BNI', 'is_active' => false]);
        $this->post('/lapor', $this->payload(['payment_channel_id' => $channel->id]))->assertSessionHasErrors('payment_channel_id');
        $this->assertDatabaseCount('payment_reports', 0);
    }

    public function test_channel_without_complete_receiving_account_cannot_be_reported(): void
    {
        $channel = PaymentChannel::firstOrFail();
        $channel->update(['account_number' => null, 'account_holder' => null]);

        $this->get('/lapor')->assertInertia(fn (Assert $page) => $page->component('Student/ReportForm')
            ->where('channels', fn ($channels) => collect($channels)->every(fn ($item) => $item['id'] !== $channel->id)));
        $this->post('/lapor', $this->payload(['payment_channel_id' => $channel->id]))
            ->assertSessionHasErrors('payment_channel_id');
        $this->assertDatabaseCount('payment_reports', 0);
    }

    public function test_incomplete_active_channel_closes_public_reporting_until_resolved(): void
    {
        $channel = PaymentChannel::where('is_active', true)->firstOrFail();
        $channel->update(['account_number' => null, 'account_holder' => null]);

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('activePeriod.is_open_for_submission', false));
        $otherChannel = PaymentChannel::reportable()->firstOrFail();
        $this->post('/lapor', $this->payload(['payment_channel_id' => $otherChannel->id]))
            ->assertSessionHas('error', 'Pelaporan baru sedang ditutup oleh Bagian Keuangan. Anda tetap dapat memeriksa laporan sebelumnya.');

        $channel->update(['is_active' => false]);
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('activePeriod.is_open_for_submission', true));
    }

    public function test_report_retains_receiving_account_when_channel_configuration_changes(): void
    {
        $report = $this->submit();
        $channel = $report->paymentChannel;
        $original = $report->channel_snapshot;
        $this->assertSame('0001234567', $original['account_number']);

        $channel->update(['channel_name' => 'Nama Kanal Baru', 'account_number' => '0099999999']);
        $this->assertSame($original, $report->fresh()->channel_snapshot);
        $this->actingAs($this->staff())->get('/verifikasi?selected='.$report->id)
            ->assertInertia(fn (Assert $page) => $page
                ->where('selectedReport.channel_name', $original['channel_name'])
                ->where('selectedReport.channel_snapshot.account_number', '0001234567'));
    }

    public function test_channel_upgrade_preserves_existing_reports_and_disabled_choices(): void
    {
        $channel = PaymentChannel::where('bank_name', 'Bank BJB')->where('channel_type', 'digi')->firstOrFail();
        $report = $this->submit(['payment_channel_id' => $channel->id]);
        $channel->update(['channel_name' => 'BJB DIGI / DIGI Mobile', 'is_active' => false]);
        $migration = require database_path('migrations/2026_12_07_000002_support_bjb_and_bni_payment_channels.php');
        $migration->up();
        $migration->up();
        $this->assertSame($channel->id, $report->fresh()->payment_channel_id);
        $this->assertFalse($channel->fresh()->is_active);
        $this->assertSame('Mobile / Internet Banking ke Bank BJB', $channel->fresh()->channel_name);
        $this->assertDatabaseCount('payment_channels', 16);
    }

    public function test_new_bank_channels_are_inactive_until_accounts_are_configured(): void
    {
        $existing = PaymentChannel::where('bank_name', 'Bank BNI')->where('channel_type', 'teller')->firstOrFail();
        $existing->update(['account_number' => '0001234567', 'account_holder' => 'Rekening Pengujian']);

        PaymentChannel::whereIn('bank_name', ['Bank BRI', 'Bank BSI'])->delete();
        $migration = require database_path('migrations/2026_12_18_000002_add_bri_bsi_payment_channels.php');
        $migration->up();
        $migration->up();

        $this->assertDatabaseCount('payment_channels', 16);
        $this->assertSame('0001234567', $existing->fresh()->account_number);
        $this->assertSame(8, PaymentChannel::whereIn('bank_name', ['Bank BRI', 'Bank BSI'])->where('is_active', false)->count());
        $this->assertSame(0, PaymentChannel::reportable()->whereIn('bank_name', ['Bank BRI', 'Bank BSI'])->count());
    }

    public function test_default_seed_has_no_users_or_transactions_and_preserves_admin_changes(): void
    {
        $this->assertDatabaseCount('users', 0);
        $this->assertDatabaseCount('payment_reports', 0);
        Faculty::where('code', 'FTI')->update(['is_active' => false]);
        $ners = PaymentType::where('code', 'NERS')->firstOrFail();
        $ners->faculties()->sync([Faculty::where('code', 'FTI')->value('id')]);
        $this->seed(DatabaseSeeder::class);
        $this->assertFalse(Faculty::where('code', 'FTI')->first()->is_active);
        $this->assertTrue(AcademicPeriod::current()->is_open_for_submission);
        $this->assertSame(['FTI'], $ners->fresh()->faculties->pluck('code')->all());
        $this->assertDatabaseHas('study_programs', ['code' => 'MPBI', 'name' => 'Pendidikan Bahasa Indonesia', 'degree' => 'S2']);
        $this->assertDatabaseMissing('study_programs', ['code' => 'MI']);
    }

    public function test_demo_seed_is_blocked_in_production(): void
    {
        $this->app->instance('env', 'production');
        $this->expectException(\LogicException::class);
        (new DemoSeeder)->run();
    }

    public function test_submission_success_is_session_protected_and_status_credentials_leave_url(): void
    {
        $report = $this->submit();
        $this->get('/lapor/sukses/'.$report->report_code)->assertOk()->assertHeader('Referrer-Policy', 'no-referrer');
        $this->flushSession();
        $this->get('/lapor/sukses/'.$report->report_code)->assertRedirect('/cek-status?code='.$report->report_code);
        $this->get('/cek-status?code='.$report->report_code)->assertInertia(fn (Assert $page) => $page->where('report', null));
        $this->post('/cek-status', ['code' => $report->report_code, 'identifier' => 'wrong'])->assertInertia(fn (Assert $page) => $page->where('notFound', true)->where('report', null));
        $this->post('/cek-status', ['code' => strtolower($report->report_code), 'identifier' => $report->student_identifier])->assertRedirect('/cek-status?code='.$report->report_code);
        $this->get('/cek-status?code='.$report->report_code)->assertInertia(fn (Assert $page) => $page
            ->where('report.student_name', 'Mahasiswa Uji')->missing('report.slip_file_hash')->missing('report.logs.0.ip_address'));
        $this->travel(31)->minutes();
        $this->get('/cek-status?code='.$report->report_code)->assertInertia(fn (Assert $page) => $page->where('report', null));
    }

    public function test_repeated_submission_reuses_report_and_does_not_write_an_extra_file(): void
    {
        $data = $this->payload();
        $this->post('/lapor', $data)->assertRedirect();
        $this->post('/lapor', $data)->assertRedirect();
        $this->assertDatabaseCount('payment_reports', 1);
        $this->assertDatabaseCount('report_logs', 1);
        $this->assertCount(1, Storage::disk('local')->allFiles('slips'));
    }

    public function test_sum_duplicate_items_and_pmb_restrictions_are_validated_on_server(): void
    {
        $this->post('/lapor', $this->payload(['slip_total_amount' => 200000]))->assertSessionHasErrors('slip_total_amount');
        $data = $this->payload();
        $data['items'][] = $data['items'][0];
        $data['slip_total_amount'] = 200000;
        $this->post('/lapor', $data)->assertSessionHasErrors('items.0.payment_type_id');
        $this->post('/lapor', $this->payload(['identifier_type' => 'PMB']))->assertSessionHasErrors('items.0.payment_type_id');
        $this->assertDatabaseCount('payment_reports', 0);
    }

    public function test_inactive_master_data_and_cross_faculty_program_are_rejected(): void
    {
        $data = $this->payload();
        PaymentChannel::whereKey($data['payment_channel_id'])->update(['is_active' => false]);
        $this->post('/lapor', $data)->assertSessionHasErrors('payment_channel_id');
        PaymentChannel::whereKey($data['payment_channel_id'])->update(['is_active' => true]);
        StudyProgram::whereKey($data['study_program_id'])->update(['is_active' => false]);
        $this->post('/lapor', $data)->assertSessionHasErrors('study_program_id');
        StudyProgram::whereKey($data['study_program_id'])->update(['is_active' => true]);
        $this->post('/lapor', array_replace($data, ['study_program_id' => StudyProgram::where('code', 'PGSD')->value('id')]))->assertSessionHasErrors('study_program_id');
        Faculty::whereKey($data['faculty_id'])->update(['is_active' => false]);
        $this->post('/lapor', $data)->assertSessionHasErrors('faculty_id');
    }

    public function test_no_active_or_closed_period_stops_new_submissions(): void
    {
        AcademicPeriod::query()->update(['is_active' => false]);
        $this->assertNull(AcademicPeriod::current());
        $this->post('/lapor', $this->payload())->assertSessionHas('error');
        AcademicPeriod::first()->update(['is_active' => true, 'is_open_for_submission' => false]);
        $this->post('/lapor', $this->payload())->assertSessionHas('error');
        $this->assertDatabaseCount('payment_reports', 0);
    }

    public function test_malicious_upload_does_not_create_reports(): void
    {
        $this->post('/lapor', $this->payload(['slip_file' => UploadedFile::fake()->createWithContent('slip.jpg', '<?php echo "unsafe";')]))->assertSessionHasErrors('slip_file');
        $this->assertDatabaseCount('payment_reports', 0);
    }

    public function test_failed_storage_does_not_create_report(): void
    {
        $this->mock(SlipStorageService::class)->shouldReceive('store')->once()->andThrow(new \RuntimeException('disk full'));
        $this->post('/lapor', $this->payload())->assertSessionHasErrors('slip_file');
        $this->assertDatabaseCount('payment_reports', 0);
    }

    public function test_audit_failure_rolls_back_report_and_removes_uploaded_file(): void
    {
        ReportLog::creating(fn () => throw new \RuntimeException('audit unavailable'));
        $this->post('/lapor', $this->payload())->assertSessionHasErrors('slip_file');
        $this->assertDatabaseCount('payment_reports', 0);
        $this->assertCount(0, Storage::disk('local')->allFiles('slips'));
    }

    public function test_turnstile_fails_closed_and_handles_service_outage(): void
    {
        config(['services.turnstile.secret_key' => null]);
        $service = app(TurnstileService::class);
        $this->assertTrue($service->verify('local-development'));
        $this->assertFalse($service->verify('invented-token'));
        $this->app->instance('env', 'production');
        $this->assertFalse($service->verify('local-development'));
        config(['services.turnstile.secret_key' => 'test-secret']);
        Http::fake(function ($request) {
            if ($request['response'] === 'network-failure') {
                throw new ConnectionException;
            }

            return Http::response(['success' => $request['response'] === 'real-token']);
        });
        $this->assertFalse($service->verify('invalid'));
        $this->assertTrue($service->verify('real-token'));
        $this->assertFalse($service->verify('network-failure'));
    }

    public function test_staff_cannot_steal_release_or_decide_another_active_lock(): void
    {
        $report = $this->submit();
        $owner = $this->staff();
        $other = $this->staff('admin');
        $this->actingAs($owner)->post('/verifikasi/'.$report->id.'/lock')->assertRedirect();
        $this->actingAs($other)->post('/verifikasi/'.$report->id.'/lock')->assertStatus(409);
        $this->post('/verifikasi/'.$report->id.'/release')->assertStatus(409);
        $this->post('/verifikasi/'.$report->id.'/approve', ['bank_checked' => true, 'revision_count' => 0])->assertSessionHas('error');
        $this->assertSame('PENDING', $report->fresh()->status);
        $this->travel(11)->minutes();
        $this->post('/verifikasi/'.$report->id.'/lock')->assertRedirect();
        $this->assertSame($other->id, $report->fresh()->locked_by);
    }

    public function test_approval_requires_bank_confirmation_and_latest_revision(): void
    {
        $report = $this->submit();
        $this->actingAs($this->staff())->post('/verifikasi/'.$report->id.'/approve', ['revision_count' => 0])->assertSessionHasErrors('bank_checked');
        $report->update(['status' => 'REVISED', 'revision_count' => 1]);
        $this->post('/verifikasi/'.$report->id.'/approve', ['bank_checked' => true, 'revision_count' => 0])->assertSessionHas('error');
        $this->assertSame('REVISED', $report->fresh()->status);
        $this->post('/verifikasi/'.$report->id.'/approve', ['bank_checked' => true, 'revision_count' => 1])->assertSessionHas('error');
        $this->post('/verifikasi/'.$report->id.'/reject', ['rejection_reason' => 'Nominal tidak sesuai slip', 'revision_count' => 1])->assertSessionHas('error');
        $this->assertSame('REVISED', $report->fresh()->status);
        $this->post('/verifikasi/'.$report->id.'/lock')->assertRedirect();
        $this->post('/verifikasi/'.$report->id.'/approve', ['bank_checked' => true, 'revision_count' => 1])->assertSessionHas('success');
        $this->assertSame('VERIFIED', $report->fresh()->status);
        $this->post('/verifikasi/'.$report->id.'/lock')->assertStatus(409);
    }

    public function test_switching_reports_releases_previous_lock_and_release_stays_unlocked(): void
    {
        $first = $this->submit();
        $second = $this->submit();
        $staff = $this->staff();
        $this->actingAs($staff)->get('/verifikasi?selected='.$first->id)->assertOk();
        $this->assertSame($staff->id, $first->fresh()->locked_by);
        $this->get('/verifikasi?selected='.$second->id)->assertOk();
        $this->assertNull($first->fresh()->locked_by);
        $this->assertSame($staff->id, $second->fresh()->locked_by);
        $this->followingRedirects()->post('/verifikasi/'.$second->id.'/release')->assertOk();
        $this->assertNull($second->fresh()->locked_by);
    }

    public function test_revision_corrects_identity_items_and_preserves_previous_evidence(): void
    {
        $report = $this->submit();
        $oldPath = $report->slip_file_path;
        $oldDestination = $report->channel_snapshot;
        $newChannel = PaymentChannel::where('bank_name', 'Bank BNI')->firstOrFail();
        $report->update(['status' => 'REJECTED', 'rejection_reason' => 'Nominal salah']);
        $data = $this->payload(['corrected_identifier' => 'NEW-NIM-001', 'student_name' => 'Nama Diperbaiki', 'slip_total_amount' => 250000, 'payment_channel_id' => $newChannel->id,
            'items' => [['payment_type_id' => PaymentType::where('code', 'UAS')->value('id'), 'amount' => 250000]],
        ]);
        $this->post('/revisi/'.$report->report_code, $data)->assertSessionHasNoErrors()->assertRedirect('/cek-status?code='.$report->report_code);
        $report->refresh();
        $this->assertSame('REVISED', $report->status);
        $this->assertSame(250000, $report->total_amount);
        $this->assertSame('NEW-NIM-001', $report->student_identifier);
        $this->assertSame('Nama Diperbaiki', $report->student_name);
        $this->assertSame(1, $report->revision_count);
        $this->assertSame('Bank BNI', $report->channel_snapshot['bank_name']);
        $this->assertSame($oldDestination, $report->logs()->where('action', 'REVISED')->first()->metadata['before']['channel_snapshot']);
        $this->assertSame($oldPath, $report->logs()->where('action', 'REVISED')->first()->metadata['before']['slip_file_path']);
        Storage::disk('local')->assertExists($oldPath);
        Storage::disk('local')->assertExists($report->slip_file_path);
        $this->get('/cek-status?code='.$report->report_code)->assertInertia(fn (Assert $page) => $page->missing('report.logs.0.metadata')->missing('report.logs.0.previous_version'));
        $this->post('/revisi/'.$report->report_code, array_replace($data, ['student_identifier' => 'NEW-NIM-001']))->assertSessionHas('error');
        $this->assertSame(1, $report->fresh()->revision_count);
        $log = $report->logs()->where('action', 'REVISED')->first();
        $this->actingAs($this->staff())->get('/verifikasi?selected='.$report->id)
            ->assertInertia(fn (Assert $page) => $page->where('selectedReport.logs.0.previous_version.total_amount', 100000));
        $this->get('/media/slip/'.$report->id.'?version='.$log->id)->assertOk();
        $other = $this->submit();
        $this->get('/media/slip/'.$other->id.'?version='.$log->id)->assertNotFound();
    }

    public function test_revision_limit_cannot_be_bypassed_and_wrong_identifier_is_denied(): void
    {
        $report = $this->submit();
        $report->update(['status' => 'REJECTED', 'revision_count' => 3]);
        $this->post('/revisi/'.$report->report_code, $this->payload(['student_identifier' => 'wrong']))->assertNotFound();
        $this->post('/revisi/'.$report->report_code, $this->payload())->assertSessionHas('error');
        $this->assertSame(3, $report->fresh()->revision_count);
        $this->assertSame('REJECTED', $report->fresh()->status);
        $this->assertCount(1, Storage::disk('local')->allFiles('slips'));
    }

    public function test_inactive_staff_is_logged_out_and_cannot_read_media_or_certificate(): void
    {
        $report = $this->submit();
        $report->update(['status' => 'VERIFIED']);
        $this->flushSession();
        $inactive = $this->staff();
        $inactive->update(['is_active' => false]);
        $this->actingAs($inactive)->get('/bukti-verifikasi/'.$report->report_code.'/download')->assertForbidden();
        $this->get('/media/slip/'.$report->id)->assertRedirect('/login');
        $this->assertGuest();
        $this->get('/login')->assertOk();
    }

    public function test_certificate_requires_lookup_and_responds_to_revoked_verification(): void
    {
        $report = $this->submit();
        $report->update(['status' => 'VERIFIED']);
        $this->flushSession();
        $this->get('/bukti-verifikasi/'.$report->report_code.'/download?identifier='.$report->student_identifier)->assertForbidden();
        $this->post('/cek-status', ['code' => $report->report_code, 'identifier' => $report->student_identifier])->assertRedirect();
        $this->get('/bukti-verifikasi/'.$report->report_code.'/download')->assertOk();
        $report->update(['status' => 'REJECTED']);
        $this->get('/bukti-verifikasi/'.$report->report_code.'/download')->assertForbidden();
    }

    public function test_status_lookup_is_rate_limited(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->post('/cek-status', ['code' => 'UNKNOWN', 'identifier' => 'wrong'])->assertOk();
        }
        $this->post('/cek-status', ['code' => 'UNKNOWN', 'identifier' => 'wrong'])->assertStatus(429);
    }

    public function test_campus_shared_ip_accepts_different_students_but_limits_one_identifier(): void
    {
        for ($i = 0; $i < 6; $i++) {
            $this->post('/lapor', $this->payload(['student_identifier' => 'STUDENT-'.$i]))->assertRedirect();
        }
        for ($i = 0; $i < 4; $i++) {
            $this->post('/lapor', $this->payload(['student_identifier' => 'STUDENT-0']))->assertRedirect();
        }
        $this->post('/lapor', $this->payload(['student_identifier' => 'STUDENT-0']))->assertStatus(429);
    }

    public function test_malformed_status_and_identity_inputs_return_validation_errors(): void
    {
        $this->post('/cek-status', ['code' => ['invalid'], 'identifier' => 'test'])->assertSessionHasErrors('code');
        $this->post('/lapor', $this->payload(['student_identifier' => ['invalid']]))->assertSessionHasErrors('student_identifier');
        $this->post('/lapor', $this->payload(['student_contact' => ['invalid'], 'faculty_id' => ['invalid']]))->assertSessionHasErrors(['student_contact', 'faculty_id']);
    }

    public function test_export_preserves_identifiers_and_treats_student_text_as_text(): void
    {
        $report = $this->submit(['student_name' => '=HYPERLINK("https://example.invalid","text")']);
        $this->actingAs($this->staff());
        $response = $this->get('/export/excel?status=ALL')->assertOk();
        $workbook = IOFactory::load($response->baseResponse->getFile()->getPathname());
        $this->assertSame(['Rekap_Per_Slip', 'Rincian_Per_Item', 'Ringkasan_Summary'], $workbook->getSheetNames());
        $sheet = $workbook->getSheet(0);
        $this->assertSame($report->student_identifier, $sheet->getCell('F2')->getValue());
        $this->assertSame(DataType::TYPE_STRING, $sheet->getCell('G2')->getDataType());
        $this->assertSame(DataType::TYPE_NUMERIC, $sheet->getCell('K2')->getDataType());
        $summary = $workbook->getSheet(2)->toArray();
        $total = collect($summary)->first(fn ($row) => $row[0] === 'TOTAL JENIS PEMBAYARAN');
        $this->assertSame(100000, (int) preg_replace('/[^0-9]/', '', (string) $total[2]));
        $this->assertSame(0, (int) preg_replace('/[^0-9]/', '', (string) $total[3]));
        $rawSummary = $workbook->getSheet(2)->toArray(null, false, false);
        $rawTotal = collect($rawSummary)->first(fn ($row) => $row[0] === 'TOTAL JENIS PEMBAYARAN');
        $this->assertSame(0, $rawTotal[3]);
        $workbook->disconnectWorksheets();
    }

    public function test_dashboard_counts_only_verified_money_and_fraud_query_matches_inspector(): void
    {
        $first = $this->submit();
        $first->update(['status' => 'VERIFIED']);
        $second = $first->replicate();
        $second->report_code = 'SPB-DUPLICATE-TEST';
        $second->submission_key = (string) Str::uuid();
        $second->status = 'PENDING';
        $second->save();
        foreach ($first->items as $item) {
            $second->items()->create($item->only(['payment_type_id', 'amount', 'notes']));
        }
        $service = app(FraudDetectorService::class);
        $this->assertCount(3, $service->analyze($second));
        $this->assertSame(1, $service->flaggedQuery(PaymentReport::where('status', 'PENDING'))->count());
        $this->actingAs($this->staff('admin'))->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('metrics.verifiedAmount', 100000)->where('metrics.pendingCount', 1)
            ->where('facultyBreakdown.0.total', 100000)->where('topPaymentTypes.0.total', 100000));
    }

    public function test_queue_is_paginated_and_filter_dates_are_validated(): void
    {
        $report = $this->submit();
        for ($i = 0; $i < 27; $i++) {
            $copy = $report->replicate();
            $copy->report_code = 'SPB-PAGE-'.$i;
            $copy->submission_key = (string) Str::uuid();
            $copy->save();
        }
        $this->actingAs($this->staff())->get('/verifikasi')->assertInertia(fn (Assert $page) => $page
            ->has('reports', 25)->where('pagination.total', 28)->where('pagination.last_page', 2)->where('totalFilteredAmount', 2800000));
        $this->get('/verifikasi?date_from=not-a-date')->assertSessionHasErrors('date_from');
    }

    public function test_password_reset_never_flashes_password_and_revokes_remember_token(): void
    {
        $admin = $this->staff('admin');
        $target = $this->staff();
        $oldToken = $target->remember_token;
        $this->actingAs($admin)->post('/admin/users/'.$target->id.'/reset-password', [
            'password' => 'Unique-new-password-123', 'password_confirmation' => 'Unique-new-password-123',
        ])->assertRedirect()->assertSessionHas('success', fn ($value) => ! str_contains($value, 'Unique-new-password-123'));
        $this->assertTrue(Hash::check('Unique-new-password-123', $target->fresh()->password));
        $this->assertNotSame($oldToken, $target->fresh()->remember_token);
        $this->post('/admin/users/'.$admin->id.'/toggle')->assertSessionHas('error');
        $this->assertTrue($admin->fresh()->is_active);
    }

    public function test_initial_admin_command_uses_chosen_password(): void
    {
        $this->artisan('sipabu:create-admin')->expectsQuestion('Nama petugas', 'Admin Uji')
            ->expectsQuestion('Email petugas', 'admin@example.test')
            ->expectsQuestion('Kata sandi (minimal 12 karakter)', 'Chosen-password-123')
            ->expectsQuestion('Ulangi kata sandi', 'Chosen-password-123')->assertSuccessful();
        $user = User::where('email', 'admin@example.test')->firstOrFail();
        $this->assertTrue($user->isAdmin());
        $this->assertTrue(Hash::check('Chosen-password-123', $user->password));
    }
}
