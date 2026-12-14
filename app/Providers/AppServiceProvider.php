<?php

namespace App\Providers;

use App\Http\Middleware\StartSession;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Contracts\Cache\Factory as CacheFactory;
use Illuminate\Http\Request;
use Illuminate\Session\Middleware\StartSession as BaseStartSession;
use Illuminate\Session\SessionManager;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(BaseStartSession::class, fn ($app) => new StartSession(
            $app->make(SessionManager::class),
            fn () => $app->make(CacheFactory::class),
        ));
    }

    public function boot(): void
    {
        if (str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');
        }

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
