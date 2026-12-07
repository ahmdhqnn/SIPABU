<?php

namespace App\Services;

use App\Models\PaymentReport;

class FraudDetectorService
{
    /**
     * 3-Layer Anti-Fraud Detection (PRD F-VER-04):
     * 1. Exact File Match (SHA-256)
     * 2. Duplicate Bank BJB Reference Number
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
                    'title' => 'Lapis 2 — Duplicate Reference Number (Bank BJB)',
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
                    'detail' => "Identitas {$report->student_identifier} sudah memiliki laporan aktif/lunas untuk: {$desc}.",
                    'matches' => $itemMatches,
                ];
            }
        }

        return $flags;
    }
}
