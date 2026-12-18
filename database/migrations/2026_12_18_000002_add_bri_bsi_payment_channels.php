<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['Bank BRI', 'Bank BSI'] as $bank) {
            foreach ([
                'teller' => ['Teller '.$bank, 'Setoran melalui teller '.$bank],
                'digi' => ['Mobile / Internet Banking ke '.$bank, 'Transfer dari bank mana pun; bukti transaksi berhasil'],
                'atm' => ['Transfer ATM ke '.$bank, 'ATM bank mana pun; struk transaksi berhasil'],
                'transfer' => ['Transfer Bank ke '.$bank, 'Transfer sesama bank atau antarbank'],
            ] as $type => [$name, $subtitle]) {
                if (! DB::table('payment_channels')->where('bank_name', $bank)->where('channel_type', $type)->exists()) {
                    DB::table('payment_channels')->insert([
                        'bank_name' => $bank,
                        'channel_type' => $type,
                        'channel_name' => $name,
                        'subtitle' => $subtitle,
                        'is_active' => false,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        // Preserve configured accounts and any reports that reference these channels.
    }
};
