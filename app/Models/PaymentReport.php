<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable([
    'report_code',
    'submission_key',
    'academic_period_id',
    'faculty_id',
    'study_program_id',
    'payment_channel_id',
    'channel_snapshot',
    'identifier_type',
    'student_identifier',
    'student_name',
    'student_contact',
    'reference_number',
    'payment_date',
    'total_amount',
    'slip_file_path',
    'slip_file_mime',
    'slip_file_size',
    'slip_file_hash',
    'status',
    'rejection_reason',
    'revision_count',
    'verified_by',
    'verified_at',
    'locked_by',
    'locked_at',
])]
class PaymentReport extends Model
{
    use SoftDeletes;

    public const LOCK_MINUTES = 10;

    public const MAX_REVISIONS = 3;

    protected function casts(): array
    {
        return [
            'payment_date' => 'date:Y-m-d',
            'channel_snapshot' => 'array',
            'total_amount' => 'integer',
            'slip_file_size' => 'integer',
            'revision_count' => 'integer',
            'verified_at' => 'datetime',
            'locked_at' => 'datetime',
        ];
    }

    public function academicPeriod(): BelongsTo
    {
        return $this->belongsTo(AcademicPeriod::class);
    }

    public function faculty(): BelongsTo
    {
        return $this->belongsTo(Faculty::class);
    }

    public function studyProgram(): BelongsTo
    {
        return $this->belongsTo(StudyProgram::class);
    }

    public function paymentChannel(): BelongsTo
    {
        return $this->belongsTo(PaymentChannel::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function locker(): BelongsTo
    {
        return $this->belongsTo(User::class, 'locked_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(PaymentReportItem::class);
    }

    public function logs(): HasMany
    {
        return $this->hasMany(ReportLog::class)->orderByDesc('id');
    }

    public function isLockActive(): bool
    {
        return $this->locked_by !== null
            && $this->locked_at !== null
            && $this->locked_at->gt(now()->subMinutes(self::LOCK_MINUTES));
    }

    public function lockExpiresAtTimestamp(): ?int
    {
        if (! $this->isLockActive()) {
            return null;
        }

        return $this->locked_at->copy()->addMinutes(self::LOCK_MINUTES)->getTimestampMs();
    }
}
