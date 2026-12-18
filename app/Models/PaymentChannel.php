<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['account_number', 'account_holder', 'bank_name', 'channel_name', 'subtitle', 'channel_type', 'is_active'])]
class PaymentChannel extends Model
{
    public const DESTINATION_BANKS = ['Bank BJB', 'Bank BNI', 'Bank BRI', 'Bank BSI'];

    public const METHODS = ['teller', 'digi', 'atm', 'transfer'];

    public function scopeReportable(Builder $query): Builder
    {
        return $query->where('is_active', true)
            ->whereIn('bank_name', self::DESTINATION_BANKS)
            ->whereIn('channel_type', self::METHODS)
            ->whereNotNull('account_number')->where('account_number', '!=', '')
            ->whereNotNull('account_holder')->where('account_holder', '!=', '');
    }

    public function reportSnapshot(): array
    {
        return $this->only(['bank_name', 'channel_type', 'channel_name', 'account_number', 'account_holder']);
    }

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }
}
