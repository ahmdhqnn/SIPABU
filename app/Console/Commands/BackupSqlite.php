<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Throwable;
use ZipArchive;

class BackupSqlite extends Command
{
    protected $signature = 'sipabu:backup';

    protected $description = 'Cadangkan snapshot SQLite dan seluruh versi slip ke arsip privat';

    public function handle(): int
    {
        if (DB::connection()->getDriverName() !== 'sqlite') {
            $this->error('Perintah ini khusus SQLite. Gunakan backup konsisten dari server MySQL/PostgreSQL beserta direktori slip.');

            return self::FAILURE;
        }
        $lock = Cache::lock('sipabu-backup', 3600);
        if (! $lock->get()) {
            $this->error('Pencadangan lain masih berjalan.');

            return self::FAILURE;
        }
        $directory = storage_path('app/backups');
        $base = $directory.'/sipabu-'.now()->format('Ymd-His').'-'.bin2hex(random_bytes(4));
        $snapshot = $base.'.sqlite';
        $temporary = $base.'.part';
        $archive = new ZipArchive;
        $opened = false;
        try {
            File::ensureDirectoryExists($directory, 0700);
            DB::connection()->getPdo()->exec('VACUUM INTO '.DB::connection()->getPdo()->quote($snapshot));
            if ($archive->open($temporary, ZipArchive::CREATE | ZipArchive::EXCL) !== true) {
                throw new \RuntimeException('Arsip backup tidak dapat dibuat.');
            }
            $opened = true;
            $files = ['database.sqlite' => $snapshot];
            foreach (Storage::disk('local')->allFiles('slips') as $file) {
                $files['private/'.$file] = Storage::disk('local')->path($file);
            }
            $hashes = [];
            foreach ($files as $name => $path) {
                $hash = hash_file('sha256', $path);
                if ($hash === false || ! $archive->addFile($path, $name)) {
                    throw new \RuntimeException('Berkas backup tidak dapat dibaca.');
                }
                $hashes[$name] = $hash;
            }
            $archive->addFromString('manifest.json', json_encode([
                'created_at' => now()->toIso8601String(), 'database' => 'sqlite', 'sha256' => $hashes,
            ], JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT));
            $closed = $archive->close();
            $opened = false;
            if (! $closed || ! rename($temporary, $base.'.zip')) {
                throw new \RuntimeException('Arsip backup gagal diselesaikan.');
            }
            $this->info('Backup dibuat: '.$base.'.zip');
            $this->line('Salin arsip ke penyimpanan terpisah dan lakukan uji pemulihan. APP_KEY dicadangkan melalui penyimpanan rahasia terpisah.');

            return self::SUCCESS;
        } catch (Throwable $error) {
            report($error);
            $this->error('Pencadangan gagal. Periksa ruang disk, izin direktori, dan log aplikasi.');

            return self::FAILURE;
        } finally {
            if ($opened) {
                $archive->close();
            }
            File::delete([$snapshot, $temporary]);
            $lock->release();
        }
    }
}
