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
        RateLimiter::for('status', function (Request $request) {
            $code = $request->input('code', $request->route('report_code', ''));

            return [
                Limit::perMinute(60)->by('status-ip:'.$request->ip()),
                Limit::perMinute(10)->by('status-code:'.$request->ip().':'.(is_string($code) ? mb_strtoupper(mb_substr($code, 0, 30)) : 'invalid')),
            ];
        });
        RateLimiter::for('lapor', function (Request $request) {
            $identifier = $request->input('student_identifier');
            $identifier = is_string($identifier) ? mb_strtolower(trim(mb_substr($identifier, 0, 30))) : 'invalid';

            // Campus Wi-Fi shares an IP; keep the tighter limit per student.
            return [
                Limit::perMinutes(10, 120)->by('lapor-ip:'.$request->ip()),
                Limit::perMinutes(10, 5)->by('lapor-student:'.$request->ip().':'.$identifier),
            ];
        });
    }
}
