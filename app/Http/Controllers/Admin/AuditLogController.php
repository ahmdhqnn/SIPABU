<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ReportLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $action = (string) $request->query('action', '');

        $logs = ReportLog::with('paymentReport:id,report_code')
            ->when($action !== '', fn ($q) => $q->where('action', $action))
            ->when($search !== '', function ($q) use ($search) {
                $like = "%{$search}%";
                $q->where(function ($sq) use ($like) {
                    $sq->where('actor_name', 'like', $like)
                        ->orWhere('notes', 'like', $like)
                        ->orWhere('ip_address', 'like', $like)
                        ->orWhereHas('paymentReport', fn ($rq) => $rq->where('report_code', 'like', $like));
                });
            })
            ->orderByDesc('id')
            ->paginate(20)->withQueryString()
            ->through(fn (ReportLog $lg) => [
                'id' => $lg->id,
                'payment_report_id' => $lg->payment_report_id,
                'report_code' => $lg->paymentReport?->report_code ?? '#'.$lg->payment_report_id,
                'actor_type' => $lg->actor_type,
                'actor_name' => $lg->actor_name,
                'action' => $lg->action,
                'previous_status' => $lg->previous_status,
                'new_status' => $lg->new_status,
                'notes' => $lg->notes,
                'ip_address' => $lg->ip_address,
                'created_at' => $lg->created_at?->format('Y-m-d H:i:s'),
            ]);

        return Inertia::render('Admin/AuditLogs', [
            'logs' => $logs,
            'filters' => ['search' => $search, 'action' => $action],
        ]);
    }
}
