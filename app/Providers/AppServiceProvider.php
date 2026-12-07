<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        // PRD Section 8.1: Rate Limiting publik maksimal 5 pengiriman per IP per 10 menit
        RateLimiter::for('lapor', function (Request $request) {
            return Limit::perMinutes(10, 5)->by($request->ip())->response(function () {
                return back()->with('error', 'Terlalu banyak pengiriman dari IP Anda (maksimal 5 laporan per 10 menit). Coba lagi beberapa saat.');
            });
        });
    }
}
