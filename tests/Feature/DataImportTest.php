<?php

namespace Tests\Feature;

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\PaymentChannel;
use App\Models\PaymentType;
use App\Models\StudyProgram;
use App\Models\User;
use App\Services\MasterDataImport;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Tests\TestCase;

class DataImportTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function file(string $type, array $rows): UploadedFile
    {
        $book = (new MasterDataImport)->template($type);
        foreach ($rows as $index => $values) {
            foreach ($values as $col => $value) {
                $book->getActiveSheet()->setCellValueExplicit([$col + 1, $index + 2], (string) $value, DataType::TYPE_STRING);
            }
        }
        ob_start();
        (new Xlsx($book))->save('php://output');
        $content = ob_get_clean();
        $book->disconnectWorksheets();

        return UploadedFile::fake()->createWithContent('data.xlsx', $content);
    }

    private function admin(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin', 'is_active' => true]));
    }

    public function test_import_and_templates_require_admin(): void
    {
        $this->get('/admin/imports/students/template')->assertRedirect('/login');
        $this->actingAs(User::factory()->create(['role' => 'verifier', 'is_active' => true]));
        $this->get('/admin/imports/students/template')->assertForbidden();
        $this->post('/admin/imports/students')->assertForbidden();
        $this->admin();
        foreach (array_keys(MasterDataImport::HEADERS) as $type) {
            $this->get("/admin/imports/{$type}/template")->assertOk()->assertDownload("templat-{$type}.xlsx");
        }
        $this->get('/admin/imports/unknown/template')->assertNotFound();
    }

    public function test_file_downloads_do_not_become_the_back_redirect_target(): void
    {
        $this->admin();
        $this->get('/verifikasi')->assertOk();
        $this->withHeaders([
            'X-Requested-With' => 'XMLHttpRequest',
            'X-Inertia' => 'true',
            'X-Inertia-Version' => (new HandleInertiaRequests)->version(request()) ?? '',
        ])->get('/admin/master-data')->assertOk();
        $this->get('/admin/imports/faculties/template')->assertOk();
        $this->get('/admin/qr-poster/svg')->assertOk();

        $this->post('/admin/periods', [])->assertRedirect('/admin/master-data');
    }

    public function test_student_import_preserves_leading_zero_and_is_atomic(): void
    {
        $this->admin();
        $program = StudyProgram::with('faculty')->first();
        $row = ['001234567', 'Mahasiswa Uji Impor', '081234567890', $program->faculty->code, $program->code, '1'];
        $this->post('/admin/imports/students', ['file' => $this->file('students', [$row])])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('students', ['identifier' => '001234567', 'contact' => '081234567890']);
        $new = array_replace($row, [0 => '009999999']);
        $this->post('/admin/imports/students', ['file' => $this->file('students', [$new, $row])])->assertSessionHasErrors('file');
        $this->assertDatabaseMissing('students', ['identifier' => '009999999']);
        $bad = array_replace($new, [4 => 'UNKNOWN']);
        $this->post('/admin/imports/students', ['file' => $this->file('students', [$bad])])->assertSessionHasErrors('file');
        $this->assertDatabaseCount('students', 1);
    }

    public function test_faculty_program_and_payment_rules_import(): void
    {
        $this->admin();
        $this->post('/admin/imports/faculties', ['file' => $this->file('faculties', [['FTEST', 'Fakultas Uji', '1']])])->assertSessionHasNoErrors();
        $this->post('/admin/imports/study-programs', ['file' => $this->file('study-programs', [['FTEST', 'PTEST', 'Program Uji', 'S1', '1']])])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('study_programs', ['code' => 'PTEST', 'degree' => 'S1']);
        $payment = ['UJITEST', 'Pembayaran Uji', '0', '1', 'ganjil', 'Cantumkan semester', 'FTEST', '1'];
        $this->post('/admin/imports/payment-types', ['file' => $this->file('payment-types', [$payment])])->assertSessionHasNoErrors();
        $type = PaymentType::where('code', 'UJITEST')->firstOrFail();
        $this->assertTrue($type->requires_notes);
        $this->assertSame('ganjil', $type->semester_rule);
        $this->assertSame(['FTEST'], $type->faculties->pluck('code')->all());
        $this->post('/admin/imports/faculties', ['file' => $this->file('faculties', [['FDOUBLE', 'Pertama', '1'], ['FDOUBLE', 'Duplikat', '1']])])->assertSessionHasErrors('file');
        $this->assertDatabaseMissing('faculties', ['code' => 'FDOUBLE']);
    }

    public function test_account_import_updates_matching_method_and_rolls_back_on_error(): void
    {
        $this->admin();
        $row = ['Bank BJB', 'teller', 'Teller BJB', '001234567890', 'UNIVERSITAS UJI', '', '1'];
        $count = PaymentChannel::count();
        $this->post('/admin/imports/channels', ['file' => $this->file('channels', [$row])])->assertSessionHasNoErrors();
        $this->assertDatabaseCount('payment_channels', $count);
        $this->assertDatabaseHas('payment_channels', ['bank_name' => 'Bank BJB', 'channel_type' => 'teller', 'account_number' => '001234567890']);
        $formatted = array_replace($row, [0 => 'Bank BRI', 3 => '0094-01-000424-30-0', 6 => '0']);
        $this->post('/admin/imports/channels', ['file' => $this->file('channels', [$formatted])])->assertSessionHasNoErrors();
        $this->assertDatabaseHas('payment_channels', ['bank_name' => 'Bank BRI', 'channel_type' => 'teller', 'account_number' => '009401000424300', 'is_active' => false]);
        $changed = array_replace($row, [3 => '0099999999']);
        $invalid = array_replace($row, [1 => 'invalid']);
        $this->post('/admin/imports/channels', ['file' => $this->file('channels', [$changed, $invalid])])->assertSessionHasErrors('file');
        $this->assertDatabaseMissing('payment_channels', ['account_number' => '0099999999']);
        $this->post('/admin/imports/channels', ['file' => $this->file('channels', [$changed, $changed])])->assertSessionHasErrors('file');
        $this->assertDatabaseMissing('payment_channels', ['account_number' => '0099999999']);
    }

    public function test_invalid_empty_and_oversized_workbooks_are_rejected(): void
    {
        $this->admin();
        $this->post('/admin/imports/faculties', ['file' => UploadedFile::fake()->createWithContent('bad.xlsx', 'invalid')])->assertSessionHasErrors('file');
        $this->post('/admin/imports/faculties', ['file' => $this->file('faculties', [])])->assertSessionHasErrors('file');
        $this->post('/admin/imports/faculties', ['file' => $this->file('faculties', array_fill(0, 1001, ['X', 'Test', '1']))])->assertSessionHasErrors('file');
        $this->post('/admin/imports/faculties', ['file' => $this->file('students', [['1', 'Wrong schema', '', '', '', '1']])])->assertSessionHasErrors('file');
    }

    public function test_formula_and_numeric_identifiers_are_rejected(): void
    {
        $this->admin();
        foreach ([DataType::TYPE_FORMULA, DataType::TYPE_NUMERIC] as $cellType) {
            $book = (new MasterDataImport)->template('students');
            $book->getActiveSheet()->setCellValueExplicit('A2', $cellType === DataType::TYPE_FORMULA ? '=1+1' : 12345, $cellType);
            ob_start();
            (new Xlsx($book))->save('php://output');
            $file = UploadedFile::fake()->createWithContent('unsafe.xlsx', ob_get_clean());
            $book->disconnectWorksheets();
            $this->post('/admin/imports/students', ['file' => $file])->assertSessionHasErrors('file');
        }
        $this->assertDatabaseCount('students', 0);
    }

    public function test_users_and_audit_logs_are_paginated(): void
    {
        $this->admin();
        User::factory()->count(23)->create();
        $this->get('/admin/users')->assertInertia(fn (Assert $page) => $page->has('users.data', 20)->where('users.current_page', 1));
        $this->get('/admin/users?page=2')->assertInertia(fn (Assert $page) => $page->where('users.current_page', 2)->has('users.data'));
        $this->get('/admin/audit-logs')->assertInertia(fn (Assert $page) => $page->has('logs.data')->where('logs.per_page', 20));
    }
}
