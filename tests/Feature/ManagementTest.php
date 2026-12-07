<?php

namespace Tests\Feature;

use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\Student;
use App\Models\StudyProgram;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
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
        $this->patch('/admin/channels/'.$channel->id, [...$data, 'account_holder' => ''])->assertSessionHasErrors('account_holder');
        $this->patch('/admin/channels/'.$channel->id, [...$data, 'account_number' => 'invalid'])->assertSessionHasErrors('account_number');
        $this->get('/lapor')->assertInertia(fn (Assert $page) => $page->component('Student/ReportForm')->where('channels', fn ($channels) => collect($channels)->firstWhere('id', $channel->id)['account_number'] === '00123456789'));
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
}
