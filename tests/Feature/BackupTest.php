<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use PDO;
use Tests\TestCase;
use ZipArchive;

class BackupTest extends TestCase
{
    public function test_sqlite_backup_can_restore_database_and_all_slip_versions(): void
    {
        $storage = storage_path();
        $directory = storage_path('framework/testing/backup-'.Str::uuid());
        File::ensureDirectoryExists($directory);
        touch($directory.'/source.sqlite');
        $this->app->useStoragePath($directory);
        config(['database.default' => 'backup-test', 'database.connections.backup-test' => [
            'driver' => 'sqlite', 'database' => $directory.'/source.sqlite', 'foreign_key_constraints' => true,
        ], 'cache.default' => 'array']);
        Storage::fake('local');
        DB::statement('CREATE TABLE evidence (code TEXT)');
        DB::insert('INSERT INTO evidence (code) VALUES (?)', ['BACKUP-CHECK']);
        Storage::disk('local')->put('slips/20261/original.pdf', 'original evidence');
        Storage::disk('local')->put('slips/20261/revision.pdf', 'revised evidence');
        try {
            $this->artisan('sipabu:backup')->assertSuccessful();
            $files = glob($directory.'/app/backups/*.zip');
            $this->assertCount(1, $files);
            $archive = new ZipArchive;
            $this->assertTrue($archive->open($files[0]));
            $manifest = json_decode($archive->getFromName('manifest.json'), true, flags: JSON_THROW_ON_ERROR);
            foreach ($manifest['sha256'] as $path => $hash) {
                $this->assertSame($hash, hash('sha256', $archive->getFromName($path)));
            }
            $this->assertSame('original evidence', $archive->getFromName('private/slips/20261/original.pdf'));
            $this->assertSame('revised evidence', $archive->getFromName('private/slips/20261/revision.pdf'));
            file_put_contents($directory.'/restored.sqlite', $archive->getFromName('database.sqlite'));
            $archive->close();
            $restored = new PDO('sqlite:'.$directory.'/restored.sqlite');
            $this->assertSame('ok', $restored->query('PRAGMA integrity_check')->fetchColumn());
            $this->assertSame('BACKUP-CHECK', $restored->query('SELECT code FROM evidence')->fetchColumn());
        } finally {
            DB::disconnect('backup-test');
            $this->app->useStoragePath($storage);
        }
    }
}
