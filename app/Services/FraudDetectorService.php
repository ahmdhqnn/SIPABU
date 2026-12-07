<?php

namespace App\Services;

use App\Models\PaymentReport;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;

class FraudDetectorService
{
    public function flaggedQuery(Builder $query): Builder
    {
        return $query->where(function (Builder $q) {
            $q->whereExists(function (QueryBuilder $duplicate) {
                $duplicate->selectRaw('1')->from('payment_reports as other')
                    ->whereColumn('other.id', '!=', 'payment_reports.id')->whereNull('other.deleted_at')
                    ->whereColumn('other.slip_file_hash', 'payment_reports.slip_file_hash');
            })->orWhereExists(function (QueryBuilder $duplicate) {
                $duplicate->selectRaw('1')->from('payment_reports as other')
                    ->whereColumn('other.id', '!=', 'payment_reports.id')->whereNull('other.deleted_at')
                    ->whereRaw('LOWER(TRIM(other.reference_number)) = LOWER(TRIM(payment_reports.reference_number))');
            })->orWhereExists(function (QueryBuilder $duplicate) {
                $duplicate->selectRaw('1')->from('payment_reports as other')
                    ->join('payment_report_items as other_item', 'other_item.payment_report_id', '=', 'other.id')
                    ->join('payment_report_items as current_item', 'current_item.payment_type_id', '=', 'other_item.payment_type_id')
                    ->whereColumn('current_item.payment_report_id', 'payment_reports.id')
                    ->whereColumn('other.id', '!=', 'payment_reports.id')->whereNull('other.deleted_at')
                    ->whereColumn('other.academic_period_id', 'payment_reports.academic_period_id')
                    ->whereColumn('other.identifier_type', 'payment_reports.identifier_type')
                    ->whereRaw('LOWER(TRIM(other.student_identifier)) = LOWER(TRIM(payment_reports.student_identifier))')
                    ->whereIn('other.status', ['PENDING', 'REVISED', 'VERIFIED']);
            });
        });
    }

    /**
     * 3-Layer Anti-Fraud Detection (PRD F-VER-04):
     * 1. Exact File Match (SHA-256)
     * 2. Duplicate bank reference number
     * 3. Duplicate Payment Item (Same Student Identifier + Payment Type + Academic Period in active/verified reports)
     *
     * @return array<int, array<string, mixed>>
     */
    public function analyze(PaymentReport $report): array
    {
        $report->loadMissing(['items.paymentType']);
        $flags = [];

        // Layer 1: Exact File Match (SHA-256)
        if ($report->slip_file_hash) {
            $hashMatches = PaymentReport::query()
                ->where('id', '!=', $report->id)
                ->where('slip_file_hash', $report->slip_file_hash)
                ->get(['id', 'report_code', 'status']);

            if ($hashMatches->isNotEmpty()) {
                $flags[] = [
                    'layer' => 1,
                    'code' => 'EXACT_FILE_MATCH',
                    'title' => 'Lapis 1 — Exact File Match (SHA-256 Identik)',
                    'detail' => 'Berkas bukti slip ini 100% identik (SHA-256 sama) dengan laporan: '.$hashMatches->pluck('report_code')->implode(', ').'.',
                    'matches' => $hashMatches->map(fn ($m) => ['id' => $m->id, 'code' => $m->report_code, 'status' => $m->status])->values()->all(),
                ];
            }
        }

        // Layer 2: Duplicate Reference Number
        $ref = trim((string) $report->reference_number);
        if ($ref !== '') {
            $refMatches = PaymentReport::query()
                ->where('id', '!=', $report->id)
                ->whereRaw('LOWER(TRIM(reference_number)) = ?', [mb_strtolower($ref)])
                ->get(['id', 'report_code', 'status']);

            if ($refMatches->isNotEmpty()) {
                $flags[] = [
                    'layer' => 2,
                    'code' => 'DUPLICATE_REFERENCE',
                    'title' => 'Lapis 2 — Nomor referensi berulang',
                    'detail' => "Nomor Referensi \"{$ref}\" sudah terdaftar pada laporan: ".$refMatches->pluck('report_code')->implode(', ').'.',
                    'matches' => $refMatches->map(fn ($m) => ['id' => $m->id, 'code' => $m->report_code, 'status' => $m->status])->values()->all(),
                ];
            }
        }

        // Layer 3: Duplicate Payment Item (Same Student + Payment Type + Academic Period)
        $itemTypeIds = $report->items->pluck('payment_type_id')->unique()->values()->all();
        if (! empty($itemTypeIds)) {
            $conflictingReports = PaymentReport::query()
                ->with(['items.paymentType'])
                ->where('id', '!=', $report->id)
                ->where('academic_period_id', $report->academic_period_id)
                ->where('identifier_type', $report->identifier_type)
                ->whereRaw('LOWER(TRIM(student_identifier)) = ?', [mb_strtolower(trim($report->student_identifier))])
                ->whereIn('status', ['PENDING', 'REVISED', 'VERIFIED'])
                ->whereHas('items', fn ($q) => $q->whereIn('payment_type_id', $itemTypeIds))
                ->get();

            $itemMatches = [];
            foreach ($conflictingReports as $other) {
                foreach ($other->items as $oi) {
                    if (in_array($oi->payment_type_id, $itemTypeIds, true)) {
                        $itemMatches[] = [
                            'id' => $other->id,
                            'code' => $other->report_code,
                            'status' => $other->status,
                            'typeName' => $oi->paymentType?->name ?? '#'.$oi->payment_type_id,
                        ];
                    }
                }
            }

            if (! empty($itemMatches)) {
                $desc = collect($itemMatches)->map(fn ($m) => "{$m['typeName']} ({$m['code']})")->unique()->implode(', ');
                $flags[] = [
                    'layer' => 3,
                    'code' => 'DUPLICATE_PAYMENT_ITEM',
                    'title' => 'Lapis 3 — Duplicate Payment Item (NIM + Pos Biaya + Periode)',
                    'detail' => "Identitas {$report->student_identifier} sudah memiliki laporan aktif/terverifikasi untuk: {$desc}.",
                    'matches' => $itemMatches,
                ];
            }
        }

        return $flags;
    }
}
