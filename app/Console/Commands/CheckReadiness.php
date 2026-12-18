<?php

namespace App\Console\Commands;

use App\Models\AcademicPeriod;
use App\Models\PaymentReport;
use App\Models\User;
use App\Services\SubmissionConfiguration;
use Illuminate\Console\Command;
use Illuminate\Database\Migrations\Migrator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Throwable;

class CheckReadiness extends Command
{
    protected $signature = 'sipabu:check';

    protected $description = 'Periksa konfigurasi dan data sebelum SIGAP digunakan';

    public function handle(): int
    {
        $checks = [
            'Lingkungan production' => app()->environment('production'),
            'Debug dimatikan' => ! config('app.debug'),
            'Alamat aplikasi HTTPS' => str_starts_with(config('app.url'), 'https://'),
            'Kunci aplikasi tersedia' => filled(config('app.key')),
            'Kedua kunci Turnstile tersedia' => app(SubmissionConfiguration::class)->hasProductionTurnstileKeys(),
            'Cookie sesi secure' => (bool) config('session.secure'),
            'Aset frontend terbangun' => is_file(public_path('build/manifest.json')) && ! is_file(public_path('hot')),
        ];
        try {
            $migrator = app(Migrator::class);
            $checks['Seluruh migrasi sudah diterapkan'] = $migrator->repositoryExists()
                && array_diff(
                    array_keys($migrator->getMigrationFiles(database_path('migrations'))),
                    $migrator->getRepository()->getRan()
                ) === [];
            $checks['Tepat satu periode aktif dan dibuka'] = AcademicPeriod::where('is_active', true)->count() === 1 && (bool) AcademicPeriod::current()?->is_open_for_submission;
            $checks['Admin aktif tersedia'] = User::where('role', 'admin')->where('is_active', true)->exists();
            $checks['Tidak ada akun dengan kata sandi demo'] = ! User::get()->contains(fn (User $user) => Hash::check('password', $user->password));
            $checks['Tidak ada laporan contoh bawaan'] = ! PaymentReport::whereIn('report_code', ['SPB-20261-848902', 'SPB-20261-849215', 'SPB-20261-849220'])->exists();
            $checks += app(SubmissionConfiguration::class)->checks();
            $probe = 'readiness/'.bin2hex(random_bytes(8));
            $checks['Penyimpanan privat dapat ditulis'] = Storage::disk('local')->put($probe, 'check');
            Storage::disk('local')->delete($probe);
        } catch (Throwable $error) {
            report($error);
            $checks['Basis data dan penyimpanan dapat diperiksa'] = false;
        }

        foreach ($checks as $label => $passed) {
            $passed ? $this->info('[OK] '.$label) : $this->error('[GAGAL] '.$label);
        }
        $this->line('Pemeriksaan ini belum menguji mutasi bank, pemulihan backup, perangkat QR, beban server, atau persetujuan SOP kampus.');

        return in_array(false, $checks, true) ? self::FAILURE : self::SUCCESS;
    }
}
