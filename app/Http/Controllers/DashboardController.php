<?php

namespace App\Http\Controllers;

use App\Models\Faculty;
use App\Models\PaymentReport;
use App\Models\PaymentReportItem;
use App\Services\FraudDetectorService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly FraudDetectorService $fraudDetector) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $isAdmin = $user->isAdmin();

        $totalReports = PaymentReport::count();
        $todayCount = PaymentReport::whereDate('created_at', today())->count();
        $queueQuery = PaymentReport::whereIn('status', ['PENDING', 'REVISED']);
        $pendingCount = (clone $queueQuery)->count();
        $revisedCount = (clone $queueQuery)->where('status', 'REVISED')->count();
        $activeQueue = (clone $queueQuery)->with(['faculty', 'studyProgram', 'items.paymentType'])
            ->orderByRaw("CASE WHEN status = 'REVISED' THEN 0 ELSE 1 END")
            ->orderBy('id')
            ->limit(6)
            ->get();

        $verifiedCount = PaymentReport::where('status', 'VERIFIED')->count();
        $verifiedAmount = (int) PaymentReport::where('status', 'VERIFIED')->sum('total_amount');

        $fraudQueueCount = $this->fraudDetector->flaggedQuery(clone $queueQuery)->count();

        $dailyTrend = [];
        $facultyBreakdown = [];
        $topPaymentTypes = [];

        if ($isAdmin) {
            for ($i = 4; $i >= 0; $i--) {
                $day = now()->subDays($i);
                $dStr = $day->format('Y-m-d');
                $dailyTrend[] = [
                    'date' => $dStr,
                    'label' => $day->format('m-d'),
                    'masuk' => PaymentReport::whereDate('created_at', $dStr)->count(),
                    'verified' => PaymentReport::where('status', 'VERIFIED')->whereDate('verified_at', $dStr)->count(),
                ];
            }

            $facultyBreakdown = Faculty::withCount('studyPrograms')->get()->map(function (Faculty $f) {
                $reports = PaymentReport::where('faculty_id', $f->id)->where('status', 'VERIFIED');

                return [
                    'code' => $f->code,
                    'name' => $f->name,
                    'count' => (clone $reports)->count(),
                    'total' => (int) (clone $reports)->sum('total_amount'),
                ];
            })->sortByDesc('total')->values()->all();

            $topPaymentTypes = PaymentReportItem::query()
                ->join('payment_types', 'payment_types.id', '=', 'payment_report_items.payment_type_id')
                ->join('payment_reports', 'payment_reports.id', '=', 'payment_report_items.payment_report_id')
                ->whereNull('payment_reports.deleted_at')
                ->where('payment_reports.status', 'VERIFIED')
                ->select('payment_types.name', DB::raw('COUNT(*) as item_count'), DB::raw('SUM(payment_report_items.amount) as total_amount'))
                ->groupBy('payment_types.id', 'payment_types.name')
                ->orderByDesc('total_amount')
                ->limit(6)
                ->get()
                ->map(fn ($row) => [
                    'name' => $row->name,
                    'count' => (int) $row->item_count,
                    'total' => (int) $row->total_amount,
                ])->all();
        }

        return Inertia::render('Staff/Dashboard', [
            'isAdmin' => $isAdmin,
            'metrics' => [
                'todayCount' => $todayCount,
                'totalReports' => $totalReports,
                'pendingCount' => $pendingCount,
                'revisedCount' => $revisedCount,
                'fraudQueueCount' => $fraudQueueCount,
                'verifiedCount' => $verifiedCount,
                'verifiedAmount' => $verifiedAmount,
            ],
            'dailyTrend' => $dailyTrend,
            'facultyBreakdown' => $facultyBreakdown,
            'topPaymentTypes' => $topPaymentTypes,
            'priorityQueue' => $activeQueue->take(6)->map(fn ($r) => [
                'id' => $r->id,
                'report_code' => $r->report_code,
                'student_name' => $r->student_name,
                'student_identifier' => $r->student_identifier,
                'faculty_code' => $r->faculty?->code,
                'study_program' => $r->studyProgram?->name,
                'total_amount' => (int) $r->total_amount,
                'status' => $r->status,
                'revision_count' => $r->revision_count,
                'created_at' => $r->created_at?->format('Y-m-d H:i'),
                'fraud_count' => count($this->fraudDetector->analyze($r)),
            ])->values()->all(),
        ]);
    }
}
