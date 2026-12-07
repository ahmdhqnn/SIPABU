<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['code', 'name', 'semester_type', 'is_active', 'is_open_for_submission'])]
class AcademicPeriod extends Model
{
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'is_open_for_submission' => 'boolean',
        ];
    }

    public function paymentReports(): HasMany
    {
        return $this->hasMany(PaymentReport::class);
    }

    public static function current(): ?self
    {
        return static::where('is_active', true)->first() ?? static::orderByDesc('id')->first();
    }
}
