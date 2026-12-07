<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

#[Fillable(['code', 'name', 'allow_registration_number', 'requires_notes', 'semester_rule', 'note_hint', 'is_active'])]
class PaymentType extends Model
{
    protected function casts(): array
    {
        return [
            'allow_registration_number' => 'boolean',
            'requires_notes' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function faculties(): BelongsToMany
    {
        return $this->belongsToMany(Faculty::class, 'faculty_payment_type');
    }

    public function isAllowedForFaculty(?int $facultyId): bool
    {
        $restrictedIds = $this->faculties->pluck('id')->all();
        if (empty($restrictedIds)) {
            return true;
        }

        return $facultyId !== null && in_array($facultyId, $restrictedIds, true);
    }
}
