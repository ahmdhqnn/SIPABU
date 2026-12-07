<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Keep IDs, active flags and report history; only correct shipped BJB labels.
        $legacy = [
            'Teller Bank BJB' => ['Teller Bank BJB', 'Setoran melalui teller Bank BJB'],
            'BJB DIGI / DIGI Mobile' => ['Mobile / Internet Banking ke Bank BJB', 'Transfer dari bank mana pun; bukti transaksi berhasil'],
            'ATM Bank BJB' => ['Transfer ATM ke Bank BJB', 'ATM bank mana pun; struk transaksi berhasil'],
            'Transfer Antarbank ke Rekening BJB' => ['Transfer Bank ke Bank BJB', 'Transfer sesama bank atau antarbank'],
        ];
        foreach ($legacy as $old => [$name, $subtitle]) {
            DB::table('payment_channels')->where('bank_name', 'Bank BJB')->where('channel_name', $old)
                ->update(['channel_name' => $name, 'subtitle' => $subtitle]);
        }
        foreach ([
            'teller' => ['Teller Bank BNI', 'Setoran melalui teller Bank BNI'],
            'digi' => ['Mobile / Internet Banking ke Bank BNI', 'Transfer dari bank mana pun; bukti transaksi berhasil'],
            'atm' => ['Transfer ATM ke Bank BNI', 'ATM bank mana pun; struk transaksi berhasil'],
            'transfer' => ['Transfer Bank ke Bank BNI', 'Transfer sesama bank atau antarbank'],
        ] as $type => [$name, $subtitle]) {
            if (! DB::table('payment_channels')->where('bank_name', 'Bank BNI')->where('channel_type', $type)->exists()) {
                DB::table('payment_channels')->insert([
                    'bank_name' => 'Bank BNI', 'channel_type' => $type, 'channel_name' => $name,
                    'subtitle' => $subtitle, 'is_active' => true, 'created_at' => now(), 'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        // Preserve bank labels and channels referenced by reports on rollback.
    }
};
