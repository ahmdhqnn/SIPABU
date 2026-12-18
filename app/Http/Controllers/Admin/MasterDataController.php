<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AcademicPeriod;
use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentType;
use App\Models\StudyProgram;
use App\Services\SubmissionConfiguration;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MasterDataController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/MasterData', [
            'periods' => AcademicPeriod::orderByDesc('id')->get(),
            'faculties' => Faculty::with(['studyPrograms' => fn ($q) => $q->orderBy('id')])->orderBy('id')->get(),
            'paymentTypes' => PaymentType::with('faculties:id,code')->orderBy('id')->get()->map(fn (PaymentType $pt) => [
                'id' => $pt->id,
                'code' => $pt->code,
                'name' => $pt->name,
                'allow_registration_number' => $pt->allow_registration_number,
                'requires_notes' => $pt->requires_notes,
                'semester_rule' => $pt->semester_rule,
                'note_hint' => $pt->note_hint,
                'is_active' => $pt->is_active,
                'faculty_ids' => $pt->faculties->pluck('id')->values()->all(),
                'faculty_codes' => $pt->faculties->pluck('code')->values()->all(),
            ]),
            'channels' => PaymentChannel::orderBy('id')->get(),
            'submissionChecks' => app(SubmissionConfiguration::class)->checks(),
        ]);
    }

    public function storePeriod(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:10', 'unique:academic_periods,code'],
            'name' => ['required', 'string', 'max:100'],
            'semester_type' => ['required', Rule::in(['ganjil', 'genap', 'pendek'])],
        ]);

        AcademicPeriod::create([...$data, 'is_active' => false, 'is_open_for_submission' => false]);

        return back()->with('success', "Periode {$data['name']} berhasil ditambahkan.");
    }

    public function activatePeriod(AcademicPeriod $period): RedirectResponse
    {
        DB::transaction(function () use ($period) {
            AcademicPeriod::query()->update(['is_active' => false, 'is_open_for_submission' => false]);
            AcademicPeriod::whereKey($period->id)->update(['is_active' => true, 'is_open_for_submission' => false]);
        });

        return back()->with('success', "Periode aktif diubah ke {$period->name}. Pelaporan masih ditutup sampai Anda membukanya.");
    }

    public function togglePeriodSubmission(AcademicPeriod $period): RedirectResponse
    {
        if (! $period->is_open_for_submission) {
            if (! $period->is_active) {
                return back()->with('error', 'Aktifkan periode ini sebelum membuka pelaporan.');
            }
            $incomplete = array_keys(array_filter(app(SubmissionConfiguration::class)->checks(), fn ($ready) => ! $ready));
            if ($incomplete !== []) {
                return back()->with('error', 'Pelaporan belum dapat dibuka. Lengkapi: '.implode(', ', $incomplete).'.');
            }
            if (app()->environment('production') && ! app(SubmissionConfiguration::class)->hasProductionTurnstileKeys()) {
                return back()->with('error', 'Siapkan kunci verifikasi keamanan di server sebelum membuka pelaporan.');
            }
        }
        $period->update(['is_open_for_submission' => ! $period->is_open_for_submission]);

        return back()->with(
            $period->is_open_for_submission ? 'success' : 'warning',
            "Formulir pelaporan periode {$period->name} ".($period->is_open_for_submission ? 'dibuka.' : 'ditutup.')
        );
    }

    public function storeFaculty(Request $request): RedirectResponse
    {
        $request->merge(['code' => strtoupper(trim((string) $request->input('code', '')))]);
        $data = $request->validate([
            'code' => ['required', 'string', 'max:20', 'unique:faculties,code'],
            'name' => ['required', 'string', 'max:150'],
        ]);

        Faculty::create(['code' => $data['code'], 'name' => $data['name'], 'is_active' => true]);

        return back()->with('success', "Fakultas {$data['code']} berhasil ditambahkan.");
    }

    public function toggleFaculty(Faculty $faculty): RedirectResponse
    {
        $faculty->update(['is_active' => ! $faculty->is_active]);

        return back()->with('success', "Status Fakultas {$faculty->code} diperbarui.");
    }

    public function storeStudyProgram(Request $request): RedirectResponse
    {
        $request->merge(['code' => strtoupper(trim((string) $request->input('code', '')))]);
        $data = $request->validate([
            'faculty_id' => ['required', 'integer', 'exists:faculties,id'],
            'code' => ['required', 'string', 'max:20', Rule::unique('study_programs', 'code')->where('faculty_id', $request->input('faculty_id'))],
            'name' => ['required', 'string', 'max:150'],
            'degree' => ['required', Rule::in(['D3', 'S1', 'S2', 'Profesi'])],
        ]);

        StudyProgram::create([...$data, 'is_active' => true]);

        return back()->with('success', "Program Studi {$data['name']} berhasil ditambahkan.");
    }

    public function toggleStudyProgram(StudyProgram $studyProgram): RedirectResponse
    {
        $studyProgram->update(['is_active' => ! $studyProgram->is_active]);

        return back()->with('success', "Status program studi {$studyProgram->name} diperbarui.");
    }

    public function storePaymentType(Request $request): RedirectResponse
    {
        $request->merge(['code' => strtoupper(trim((string) $request->input('code', '')))]);
        $data = $request->validate([
            'code' => ['required', 'string', 'max:40', 'unique:payment_types,code'],
            'name' => ['required', 'string', 'max:150'],
            'note_hint' => ['nullable', 'string', 'max:255'],
            'semester_rule' => ['nullable', Rule::in(['ganjil', 'genap', 'pendek'])],
            'allow_registration_number' => ['boolean'],
            'requires_notes' => ['boolean'],
            'faculty_ids' => ['array'],
            'faculty_ids.*' => ['integer', 'exists:faculties,id'],
        ]);

        $pt = PaymentType::create([
            'code' => $data['code'],
            'name' => $data['name'],
            'note_hint' => $data['note_hint'] ?? null,
            'semester_rule' => $data['semester_rule'] ?? null,
            'allow_registration_number' => (bool) ($data['allow_registration_number'] ?? false),
            'requires_notes' => (bool) ($data['requires_notes'] ?? false),
            'is_active' => true,
        ]);
        $pt->faculties()->sync($data['faculty_ids'] ?? []);

        return back()->with('success', "Jenis pembayaran {$pt->name} berhasil ditambahkan.");
    }

    public function updatePaymentType(Request $request, PaymentType $paymentType): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'note_hint' => ['sometimes', 'nullable', 'string', 'max:255'],
            'semester_rule' => ['sometimes', 'nullable', Rule::in(['ganjil', 'genap', 'pendek'])],
            'is_active' => ['sometimes', 'boolean'],
            'allow_registration_number' => ['sometimes', 'boolean'],
            'requires_notes' => ['sometimes', 'boolean'],
            'faculty_ids' => ['sometimes', 'array'],
            'faculty_ids.*' => ['integer', 'exists:faculties,id'],
        ]);

        $paymentType->update(collect($data)->except('faculty_ids')->all());
        if (array_key_exists('faculty_ids', $data)) {
            $paymentType->faculties()->sync($data['faculty_ids']);
        }

        return back()->with('success', "Aturan jenis pembayaran {$paymentType->name} diperbarui.");
    }

    public function toggleChannel(PaymentChannel $paymentChannel): RedirectResponse
    {
        if (! $paymentChannel->is_active && (blank($paymentChannel->account_number) || blank($paymentChannel->account_holder))) {
            return back()->with('error', 'Lengkapi nomor dan nama pemilik rekening sebelum mengaktifkan kanal.');
        }

        $paymentChannel->update(['is_active' => ! $paymentChannel->is_active]);

        return back()->with('success', "Status kanal {$paymentChannel->channel_name} diperbarui.");
    }

    public function updateFaculty(Request $request, Faculty $faculty): RedirectResponse
    {
        $request->merge(['code' => strtoupper(trim((string) $request->input('code', '')))]);
        $faculty->update($request->validate([
            'code' => ['required', 'string', 'max:20', Rule::unique('faculties', 'code')->ignore($faculty)],
            'name' => ['required', 'string', 'max:150'],
        ]));

        return back()->with('success', 'Data fakultas berhasil diperbarui.');
    }

    public function updateStudyProgram(Request $request, StudyProgram $studyProgram): RedirectResponse
    {
        $request->merge(['code' => strtoupper(trim((string) $request->input('code', '')))]);
        $studyProgram->update($request->validate([
            'code' => ['required', 'string', 'max:20', Rule::unique('study_programs', 'code')->where('faculty_id', $studyProgram->faculty_id)->ignore($studyProgram)],
            'name' => ['required', 'string', 'max:150'],
            'degree' => ['required', Rule::in(['D3', 'S1', 'S2', 'Profesi'])],
        ]));

        return back()->with('success', 'Data program studi berhasil diperbarui.');
    }

    public function updatePeriod(Request $request, AcademicPeriod $period): RedirectResponse
    {
        $period->update($request->validate(['name' => ['required', 'string', 'max:100']]));

        return back()->with('success', 'Nama periode berhasil diperbarui.');
    }

    public function updateChannel(Request $request, PaymentChannel $paymentChannel): RedirectResponse
    {
        if (is_string($request->input('account_number'))) {
            $request->merge(['account_number' => preg_replace('/[ .-]/', '', $request->input('account_number'))]);
        }
        $paymentChannel->update($request->validate([
            'channel_name' => ['required', 'string', 'max:100'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'account_number' => ['nullable', 'required_with:account_holder', 'regex:/^[0-9]{5,40}$/'],
            'account_holder' => ['nullable', 'required_with:account_number', 'string', 'max:150'],
        ]));

        return back()->with('success', 'Rekening dan metode pembayaran berhasil diperbarui.');
    }
}
