<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

class CreateAdmin extends Command
{
    protected $signature = 'sipabu:create-admin';

    protected $description = 'Buat akun admin awal tanpa kata sandi bawaan';

    public function handle(): int
    {
        $data = [
            'name' => $this->ask('Nama petugas'),
            'email' => $this->ask('Email petugas'),
            'password' => $this->secret('Kata sandi (minimal 12 karakter)'),
            'password_confirmation' => $this->secret('Ulangi kata sandi'),
        ];
        $validator = Validator::make($data, [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:12', 'confirmed'],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        User::create(collect($data)->except('password_confirmation')->all() + ['role' => 'admin', 'is_active' => true]);
        $this->info('Akun admin dibuat. Aktifkan periode pelaporan dari menu Master Data.');

        return self::SUCCESS;
    }
}
