<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Routing\Route;
use Illuminate\Session\Middleware\StartSession as BaseStartSession;

/**
 * Keep session's `_previous.url` in sync with Inertia SPA navigations (which carry
 * `X-Requested-With: XMLHttpRequest` + `X-Inertia: true`), while ignoring binary/media
 * and JSON API endpoints so `back()` always returns to the active page.
 */
class StartSession extends BaseStartSession
{
    public const NON_PAGE_ROUTES = [
        'media.slip',
        'export.excel',
        'export.preview',
        'admin.imports.template',
        'admin.qr.svg',
        'bukti.download',
    ];

    protected function storeCurrentUrl(Request $request, $session)
    {
        if (in_array($request->route()?->getName(), self::NON_PAGE_ROUTES, true)) {
            return;
        }

        if (
            $request->isMethod('GET') &&
            $request->route() instanceof Route &&
            (! $request->ajax() || $request->header('X-Inertia')) &&
            ! $request->prefetch() &&
            ! $request->isPrecognitive()
        ) {
            $session->setPreviousUrl($request->fullUrl());

            if (method_exists($session, 'setPreviousRoute')) {
                $session->setPreviousRoute($request->route()->getName());
            }
        }
    }
}
