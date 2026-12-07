<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use InvalidArgumentException;

class SlipStorageService
{
    private const ALLOWED_MIMES = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'application/pdf' => 'pdf',
    ];

    /**
     * Store uploaded slip securely on non-public private storage disk with real MIME validation & SHA-256 hash.
     *
     * @return array{path: string, mime: string, size: int, hash: string}
     */
    public function store(UploadedFile $file, string $periodCode): array
    {
        $realPath = $file->getRealPath();
        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $detectedMime = $finfo->file($realPath) ?: $file->getMimeType();

        if (! isset(self::ALLOWED_MIMES[$detectedMime])) {
            throw new InvalidArgumentException('Tipe berkas tidak diizinkan. Unggah gambar JPG/PNG atau dokumen PDF asli.');
        }

        $ext = self::ALLOWED_MIMES[$detectedMime];
        $safePeriod = preg_replace('/[^A-Za-z0-9_-]/', '', $periodCode) ?: 'general';
        $filename = Str::uuid()->toString().'.'.$ext;
        $relativePath = "slips/{$safePeriod}/{$filename}";

        $contents = file_get_contents($realPath);
        $hash = hash('sha256', $contents);
        $size = strlen($contents);

        if (! Storage::disk('local')->put($relativePath, $contents)) {
            throw new \RuntimeException('Bukti pembayaran gagal disimpan. Silakan coba kembali.');
        }

        return [
            'path' => $relativePath,
            'mime' => $detectedMime,
            'size' => $size,
            'hash' => $hash,
        ];
    }

    public function exists(string $path): bool
    {
        return Storage::disk('local')->exists($path);
    }

    public function absolutePath(string $path): string
    {
        return Storage::disk('local')->path($path);
    }
}
