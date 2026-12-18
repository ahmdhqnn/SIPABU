<?php

namespace Tests\Feature;

use App\Models\AcademicPeriod;
use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentType;
use App\Models\Student;
use App\Models\StudyProgram;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\MasterDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function user(string $role): User
    {
        return User::factory()->create(['role' => $role, 'is_active' => true]);
    }

    public function test_management_requires_active_administrator(): void
    {
        $this->get('/admin/students')->assertRedirect('/login');
        $this->actingAs($this->user('verifier'));
        $this->get('/admin/students')->assertForbidden();
        $this->post('/admin/students', [])->assertForbidden();
        $this->patch('/admin/channels/'.PaymentChannel::first()->id, [])->assertForbidden();
        $this->patch('/admin/faculties/'.Faculty::first()->id, [])->assertForbidden();
    }

    public function test_student_directory_create_update_search_and_validation(): void
    {
        $this->actingAs($this->user('admin'));
        $data = ['identifier' => '00123456', 'name' => 'Mahasiswa Pengujian', 'contact' => '081200001234', 'study_program_id' => StudyProgram::first()->id, 'is_active' => true];
        $this->post('/admin/students', $data)->assertSessionHasNoErrors()->assertRedirect();
        $student = Student::firstOrFail();
        $this->assertSame('00123456', $student->identifier);
        $this->post('/admin/students', $data)->assertSessionHasErrors('identifier');
        $this->patch('/admin/students/'.$student->id, [...$data, 'name' => 'Nama Diperbarui', 'is_active' => false])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('students', ['id' => $student->id, 'name' => 'Nama Diperbarui', 'is_active' => false]);
        $this->get('/admin/students?search=00123456')->assertInertia(fn (Assert $page) => $page->component('Admin/Students')->has('students.data', 1));
        $this->patch('/admin/students/'.$student->id, [...$data, 'study_program_id' => 999999])->assertSessionHasErrors('study_program_id');
    }

    public function test_payment_account_preserves_leading_zero_and_rejects_incomplete_pair(): void
    {
        $this->actingAs($this->user('admin'));
        $channel = PaymentChannel::firstOrFail();
        $data = ['channel_name' => $channel->channel_name, 'account_number' => '00123456789', 'account_holder' => 'Universitas Pengujian'];
        $this->patch('/admin/channels/'.$channel->id, $data)->assertSessionHasNoErrors();
        $this->assertSame('00123456789', $channel->fresh()->account_number);
        $this->patch('/admin/channels/'.$channel->id, [...$data, 'account_number' => '011.001.001.1941'])->assertSessionHasNoErrors();
        $this->assertSame('0110010011941', $channel->fresh()->account_number);
        $this->patch('/admin/channels/'.$channel->id, $data)->assertSessionHasNoErrors();
        $this->patch('/admin/channels/'.$channel->id, [...$data, 'account_holder' => ''])->assertSessionHasErrors('account_holder');
        $this->patch('/admin/channels/'.$channel->id, [...$data, 'account_number' => 'invalid'])->assertSessionHasErrors('account_number');
        $this->get('/lapor')->assertInertia(fn (Assert $page) => $page->component('Student/ReportForm')->where('channels', fn ($channels) => collect($channels)->firstWhere('id', $channel->id)['account_number'] === '00123456789'));
    }

    public function test_incomplete_payment_channel_cannot_be_activated(): void
    {
        $this->actingAs($this->user('admin'));
        $channel = PaymentChannel::firstOrFail();
        $this->post('/admin/channels/'.$channel->id.'/toggle')->assertSessionHas('success');
        $this->assertFalse($channel->fresh()->is_active);

        $this->post('/admin/channels/'.$channel->id.'/toggle')->assertSessionHas('error');
        $this->assertFalse($channel->fresh()->is_active);

        $channel->update(['account_number' => '00123456789', 'account_holder' => 'Universitas Pengujian']);
        $this->post('/admin/channels/'.$channel->id.'/toggle')->assertSessionHas('success');
        $this->assertTrue($channel->fresh()->is_active);
    }

    public function test_period_stays_closed_until_required_operational_data_is_configured(): void
    {
        $this->actingAs($this->user('admin'));
        $this->post('/admin/periods', [
            'code' => '20272', 'name' => '2027/2028 Genap', 'semester_type' => 'genap',
        ])->assertSessionHasNoErrors();
        $period = AcademicPeriod::where('code', '20272')->firstOrFail();
        $this->assertFalse($period->is_open_for_submission);

        $this->post('/admin/periods/'.$period->id.'/toggle-submission')->assertSessionHas('error');
        $this->post('/admin/periods/'.$period->id.'/activate')->assertSessionHasNoErrors();
        $this->assertTrue($period->fresh()->is_active);
        $this->assertFalse($period->fresh()->is_open_for_submission);

        $this->post('/admin/periods/'.$period->id.'/toggle-submission')->assertSessionHas('error');
        $channel = PaymentChannel::firstOrFail();
        PaymentChannel::whereKeyNot($channel->id)->update(['is_active' => false]);
        $this->get('/lapor')->assertInertia(fn (Assert $page) => $page->component('Student/ReportForm')->has('channels', 0));
        $this->patch('/admin/channels/'.$channel->id, [
            'channel_name' => $channel->channel_name,
            'account_number' => '00123456789',
            'account_holder' => 'Universitas Pengujian',
        ])->assertSessionHasNoErrors();
        $this->post('/admin/periods/'.$period->id.'/toggle-submission')->assertSessionHas('success');
        $this->assertTrue($period->fresh()->is_open_for_submission);
        $this->get('/lapor')->assertInertia(fn (Assert $page) => $page->component('Student/ReportForm')->has('channels', 1));

        $this->patch('/admin/channels/'.$channel->id, [
            'channel_name' => $channel->channel_name, 'account_number' => '', 'account_holder' => '',
        ])->assertSessionHasNoErrors();
        $this->get('/lapor')->assertInertia(fn (Assert $page) => $page->component('Student/ReportForm')
            ->where('activePeriod.is_open_for_submission', false));
        $this->get('/admin/master-data')->assertInertia(fn (Assert $page) => $page->component('Admin/MasterData')
            ->where('submissionChecks.Rekening aktif dan lengkap tersedia', false));

        $other = AcademicPeriod::where('code', '20261')->firstOrFail();
        $this->post('/admin/periods/'.$other->id.'/activate')->assertSessionHasNoErrors();
        $this->assertFalse($period->fresh()->is_open_for_submission);
        $this->assertFalse($other->fresh()->is_open_for_submission);
    }

    public function test_readiness_accepts_a_curated_payment_type_list(): void
    {
        $keep = PaymentType::firstOrFail();
        PaymentType::where('id', '!=', $keep->id)->update(['is_active' => false]);
        PaymentChannel::firstOrFail()->update(['account_number' => '00123456789', 'account_holder' => 'Universitas Pengujian']);

        Artisan::call('sipabu:check');
        $output = Artisan::output();
        $this->assertStringContainsString('[OK] Jenis pembayaran aktif yang berlaku tersedia', $output);
        $this->assertStringContainsString('[OK] Rekening aktif dan lengkap tersedia', $output);
    }

    public function test_production_does_not_open_reporting_with_placeholder_turnstile_keys(): void
    {
        $this->actingAs($this->user('admin'));
        $period = AcademicPeriod::firstOrFail();
        $period->update(['is_active' => true, 'is_open_for_submission' => false]);
        PaymentChannel::firstOrFail()->update(['account_number' => '00123456789', 'account_holder' => 'Universitas Pengujian']);
        config()->set('services.turnstile.site_key', 'ISI_SITE_KEY_PRODUKSI');
        config()->set('services.turnstile.secret_key', 'ISI_SECRET_KEY_PRODUKSI');
        $this->app->instance('env', 'production');

        $this->withSession(['_token' => 'production-test-token'])
            ->post('/admin/periods/'.$period->id.'/toggle-submission', ['_token' => 'production-test-token'])
            ->assertSessionHas('error');
        $this->assertFalse($period->fresh()->is_open_for_submission);
    }

    public function test_academic_names_can_be_updated_without_changing_identifiers(): void
    {
        $this->actingAs($this->user('admin'));
        $faculty = Faculty::firstOrFail();
        $program = StudyProgram::firstOrFail();
        $this->patch('/admin/faculties/'.$faculty->id, ['code' => $faculty->code, 'name' => 'Fakultas Pengujian'])->assertSessionHasNoErrors();
        $this->patch('/admin/study-programs/'.$program->id, ['code' => $program->code, 'name' => 'Program Studi Pengujian', 'degree' => 'S1'])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('faculties', ['id' => $faculty->id, 'name' => 'Fakultas Pengujian']);
        $this->assertDatabaseHas('study_programs', ['id' => $program->id, 'name' => 'Program Studi Pengujian']);
    }

    public function test_master_codes_are_normalized_and_duplicate_codes_are_rejected(): void
    {
        $this->actingAs($this->user('admin'));
        $faculty = Faculty::where('code', 'FTI')->firstOrFail();
        $program = StudyProgram::where('faculty_id', $faculty->id)->firstOrFail();

        $this->post('/admin/faculties', ['code' => ' fti ', 'name' => 'Duplikat'])
            ->assertSessionHasErrors('code');
        $this->post('/admin/payment-types', ['code' => ' upp_ganjil ', 'name' => 'Duplikat'])
            ->assertSessionHasErrors('code');
        $this->post('/admin/study-programs', [
            'faculty_id' => $faculty->id, 'code' => strtolower($program->code),
            'name' => 'Duplikat', 'degree' => 'S1',
        ])->assertSessionHasErrors('code');

        $this->post('/admin/faculties', ['code' => ' baru ', 'name' => 'Fakultas Baru'])
            ->assertSessionHasNoErrors();
        $this->assertDatabaseHas('faculties', ['code' => 'BARU']);
        $this->patch('/admin/faculties/'.$faculty->id, ['code' => ' baru ', 'name' => $faculty->name])
            ->assertSessionHasErrors('code');

        $this->post('/admin/study-programs', [
            'faculty_id' => $faculty->id, 'code' => ' baru ',
            'name' => 'Program Baru', 'degree' => 'S1',
        ])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('study_programs', ['faculty_id' => $faculty->id, 'code' => 'BARU']);
        $this->patch('/admin/study-programs/'.$program->id, [
            'code' => ' baru ', 'name' => $program->name, 'degree' => $program->degree,
        ])->assertSessionHasErrors('code');
    }

    public function test_admin_can_set_change_and_clear_payment_semester_warning(): void
    {
        $this->actingAs($this->user('admin'));

        $this->post('/admin/payment-types', [
            'code' => 'BIAYA_UJI', 'name' => 'Biaya Uji', 'semester_rule' => 'ganjil',
        ])->assertSessionHasNoErrors();
        $type = PaymentType::where('code', 'BIAYA_UJI')->firstOrFail();
        $this->assertSame('ganjil', $type->semester_rule);

        $this->patch('/admin/payment-types/'.$type->id, ['semester_rule' => 'genap'])
            ->assertSessionHasNoErrors();
        $this->assertSame('genap', $type->fresh()->semester_rule);
        $this->get('/admin/master-data')->assertInertia(fn (Assert $page) => $page
            ->component('Admin/MasterData')
            ->where('paymentTypes', fn ($types) => collect($types)->firstWhere('id', $type->id)['semester_rule'] === 'genap'));

        $this->patch('/admin/payment-types/'.$type->id, ['semester_rule' => 'semester-lain'])
            ->assertSessionHasErrors('semester_rule');
        $this->assertSame('genap', $type->fresh()->semester_rule);

        $this->patch('/admin/payment-types/'.$type->id, ['semester_rule' => null])
            ->assertSessionHasNoErrors();
        $this->assertNull($type->fresh()->semester_rule);
    }

    public function test_seed_refreshes_only_unchanged_legacy_payment_hints(): void
    {
        $ganjil = PaymentType::where('code', 'UPP_GANJIL')->firstOrFail();
        $genap = PaymentType::where('code', 'UPP_GENAP')->firstOrFail();
        $ganjil->update(['note_hint' => 'Terikat periode semester Ganjil']);
        $genap->update(['note_hint' => 'Petunjuk khusus dari kampus']);

        $this->seed(MasterDataSeeder::class);

        $this->assertSame('Untuk UPP semester ganjil. Periksa kesesuaian dengan periode aktif.', $ganjil->fresh()->note_hint);
        $this->assertSame('Petunjuk khusus dari kampus', $genap->fresh()->note_hint);
    }

    public function test_readiness_check_detects_a_pending_migration(): void
    {
        Artisan::call('sipabu:check');
        $this->assertStringContainsString('[OK] Seluruh migrasi sudah diterapkan', Artisan::output());

        DB::table('migrations')->where('migration', '2026_12_07_000003_add_student_directory_and_payment_accounts')->delete();
        Artisan::call('sipabu:check');
        $this->assertStringContainsString('[GAGAL] Seluruh migrasi sudah diterapkan', Artisan::output());
    }
}
