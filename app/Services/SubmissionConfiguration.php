<?php

namespace App\Services;

use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentType;
use App\Models\StudyProgram;

class SubmissionConfiguration
{
    public function hasProductionTurnstileKeys(): bool
    {
        foreach (['site_key', 'secret_key'] as $key) {
            $value = (string) config('services.turnstile.'.$key);
            if (blank($value) || str_starts_with($value, 'ISI_')) {
                return false;
            }
        }

        return true;
    }

    public function isReady(): bool
    {
        return ! in_array(false, $this->checks(), true);
    }

    public function checks(): array
    {
        return [
            'Fakultas aktif tersedia' => Faculty::where('is_active', true)->exists(),
            'Program studi aktif pada fakultas aktif tersedia' => StudyProgram::where('is_active', true)
                ->whereHas('faculty', fn ($query) => $query->where('is_active', true))->exists(),
            'Jenis pembayaran aktif yang berlaku tersedia' => PaymentType::where('is_active', true)
                ->where(fn ($query) => $query->whereDoesntHave('faculties')
                    ->orWhereHas('faculties', fn ($faculty) => $faculty->where('is_active', true)
                        ->whereHas('studyPrograms', fn ($program) => $program->where('is_active', true))))->exists(),
            'Rekening aktif dan lengkap tersedia' => PaymentChannel::reportable()->exists(),
            'Seluruh kanal aktif memiliki rekening lengkap' => ! PaymentChannel::where('is_active', true)
                ->where(fn ($query) => $query->whereNull('account_number')->orWhere('account_number', '')
                    ->orWhereNull('account_holder')->orWhere('account_holder', ''))
                ->exists(),
        ];
    }
}
