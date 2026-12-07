<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['account_number', 'account_holder', 'bank_name', 'channel_name', 'subtitle', 'channel_type', 'is_active'])]
class PaymentChannel extends Model
{
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }
}
