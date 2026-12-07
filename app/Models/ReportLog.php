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
}
