<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\QrCodeService;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class QrPosterController extends Controller
{
    public function __construct(private readonly QrCodeService $qrCodeService) {}

    public function index(Request $request): Response
    {
        $request->validate(['url' => ['nullable', 'url:http,https', 'max:2048']]);
        $url = trim((string) $request->query('url', url('/lapor')));

        return Inertia::render('Admin/QrPoster', [
            'defaultUrl' => $url,
            'qrSvg' => $this->qrCodeService->svg($url, 224),
        ]);
    }

    public function svg(Request $request): HttpResponse
    {
        $request->validate(['url' => ['nullable', 'url:http,https', 'max:2048'], 'size' => ['nullable', 'integer', 'min:120', 'max:1000']]);
        $url = trim((string) $request->query('url', url('/lapor')));
        $size = min(1000, max(120, (int) $request->query('size', 600)));
        $svg = $this->qrCodeService->svg($url, $size);

        $headers = ['Content-Type' => 'image/svg+xml; charset=utf-8'];
        if ($request->boolean('download')) {
            $headers['Content-Disposition'] = 'attachment; filename="SIPABU_UNSAP_QR.svg"';
        }

        return response($svg, 200, $headers);
    }
}
