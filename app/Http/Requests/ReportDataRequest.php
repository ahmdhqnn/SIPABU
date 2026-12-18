<?php

namespace App\Http\Requests;

use App\Models\PaymentChannel;
use App\Models\PaymentType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class ReportDataRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $new = $this->routeIs('lapor.store');
        $facultyId = $this->input('faculty_id');
        $facultyId = is_string($facultyId) || is_int($facultyId) ? $facultyId : 0;

        return [
            'submission_key' => [$new ? 'required' : 'nullable', 'uuid'],
            'identifier_type' => ['required', Rule::in(['NIM', 'PMB'])],
            'faculty_id' => ['required', 'integer', Rule::exists('faculties', 'id')->where('is_active', true)],
            'study_program_id' => ['required', 'integer', Rule::exists('study_programs', 'id')->where('is_active', true)->where('faculty_id', $facultyId)],
            'student_identifier' => ['required', 'string', 'max:30'],
            'corrected_identifier' => ['sometimes', 'required', 'string', 'max:30'],
            'student_name' => ['required', 'string', 'max:150'],
            'student_contact' => ['bail', 'required', 'string', 'max:100', function ($attribute, $value, $fail) {
                $digits = strlen(preg_replace('/\D/', '', $value));
                $phone = preg_match('/^\+?[0-9][0-9\s().-]{7,24}$/', $value) && $digits >= 8 && $digits <= 15;
                if (! filter_var($value, FILTER_VALIDATE_EMAIL) && ! $phone) {
                    $fail('Isi nomor WhatsApp atau alamat email yang valid.');
                }
            }],
            'payment_channel_id' => ['required', 'integer', Rule::exists('payment_channels', 'id')->where(fn ($query) => $query
                ->where('is_active', true)
                ->whereIn('bank_name', PaymentChannel::DESTINATION_BANKS)
                ->whereIn('channel_type', PaymentChannel::METHODS)
                ->whereNotNull('account_number')->where('account_number', '!=', '')
                ->whereNotNull('account_holder')->where('account_holder', '!=', ''))],
            'payment_date' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
            'reference_number' => ['required', 'string', 'max:100'],
            'slip_file' => [$new ? 'required' : 'nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
            'slip_total_amount' => ['required', 'integer', 'min:1000', 'max:12000000000'],
            'turnstile_token' => [$new ? 'required' : 'nullable', 'string', 'max:2048'],
            'revision_note' => ['nullable', 'string', 'max:255'],
            'items' => ['required', 'array', 'min:1', 'max:24'],
            'items.*.payment_type_id' => ['required', 'integer', 'distinct', Rule::exists('payment_types', 'id')->where('is_active', true)],
            'items.*.amount' => ['required', 'integer', 'min:1000', 'max:500000000'],
            'items.*.notes' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $items = $this->input('items');
            if (array_sum(array_column($items, 'amount')) !== (int) $this->input('slip_total_amount')) {
                $validator->errors()->add('slip_total_amount', 'Jumlah rincian harus sama dengan nominal pada bukti pembayaran.');
            }

            $types = PaymentType::with('faculties:id')->whereIn('id', array_column($items, 'payment_type_id'))->get()->keyBy('id');
            foreach ($items as $index => $item) {
                $type = $types->get((int) $item['payment_type_id']);
                if (! $type->isAllowedForFaculty((int) $this->input('faculty_id'))) {
                    $validator->errors()->add("items.{$index}.payment_type_id", "{$type->name} tidak berlaku untuk fakultas terpilih.");
                }
                if ($this->input('identifier_type') === 'PMB' && ! $type->allow_registration_number) {
                    $validator->errors()->add("items.{$index}.payment_type_id", "{$type->name} memerlukan NIM. Gunakan jenis pembayaran untuk calon mahasiswa.");
                }
                if ($type->requires_notes && trim((string) ($item['notes'] ?? '')) === '') {
                    $validator->errors()->add("items.{$index}.notes", "Keterangan wajib diisi untuk {$type->name}.");
                }
            }
        }];
    }

    public function messages(): array
    {
        return [
            'slip_file.required' => 'Unggah foto atau PDF bukti pembayaran.',
            'slip_file.max' => 'Ukuran berkas maksimal 2 MB.',
            'slip_file.mimes' => 'Unggah berkas JPG, PNG, atau PDF asli.',
            'items.*.payment_type_id.distinct' => 'Gabungkan nominal untuk jenis pembayaran yang sama dalam satu baris.',
            'faculty_id.exists' => 'Pilih fakultas yang masih aktif.',
            'study_program_id.exists' => 'Pilih program studi aktif yang sesuai fakultas.',
            'payment_channel_id.exists' => 'Pilih metode pembayaran dan bank tujuan yang tersedia.',
            'turnstile_token.required' => 'Selesaikan verifikasi keamanan terlebih dahulu.',
        ];
    }
}
