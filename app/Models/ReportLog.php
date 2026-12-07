<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use LogicException;

#[Fillable([
    'payment_report_id',
    'actor_type',
    'user_id',
    'actor_name',
    'action',
    'previous_status',
    'new_status',
    'notes',
    'metadata',
    'ip_address',
    'created_at',
])]
class ReportLog extends Model
{
    public const UPDATED_AT = null;

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'metadata' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::updating(function () {
            throw new LogicException('Audit trail report_logs bersifat immutable dan tidak dapat diubah.');
        });
        static::deleting(function () {
            throw new LogicException('Audit trail report_logs bersifat immutable dan tidak dapat dihapus.');
        });
    }

    public function paymentReport(): BelongsTo
    {
        return $this->belongsTo(PaymentReport::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function previousVersion(): ?array
    {
        $before = $this->metadata['before'] ?? null;
        if (! $before) {
            return null;
        }

        return [
            ...collect($before)->only(['student_identifier', 'student_name', 'student_contact', 'reference_number', 'payment_date', 'total_amount'])->all(),
            'slip_url' => route('media.slip', ['report' => $this->payment_report_id, 'version' => $this->id]),
            'items' => collect($before['items'] ?? [])->map(fn ($item) => [
                'payment_type' => $item['payment_type']['name'] ?? '#'.$item['payment_type_id'],
                'amount' => (int) $item['amount'], 'notes' => $item['notes'] ?? null,
            ])->all(),
        ];
    }
}
