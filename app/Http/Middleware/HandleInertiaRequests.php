<?php

namespace App\Http\Middleware;

use App\Models\AcademicPeriod;
use App\Models\PaymentReport;
use App\Services\SubmissionConfiguration;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $activePeriod = AcademicPeriod::current();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'is_active' => $user->is_active,
                ] : null,
            ],
            'activePeriod' => $activePeriod ? [
                'id' => $activePeriod->id,
                'code' => $activePeriod->code,
                'name' => $activePeriod->name,
                'semester_type' => $activePeriod->semester_type,
                'is_open_for_submission' => $activePeriod->is_open_for_submission && app(SubmissionConfiguration::class)->isReady(),
            ] : null,
            'queueBadgeCount' => $user
                ? PaymentReport::whereIn('status', ['PENDING', 'REVISED'])->count()
                : 0,
            'turnstileSiteKey' => config('services.turnstile.site_key'),
            'turnstileLocalBypass' => app()->environment('local', 'testing') && ! config('services.turnstile.secret_key'),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
            ],
        ];
    }
}
