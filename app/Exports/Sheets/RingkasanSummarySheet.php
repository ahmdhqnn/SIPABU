<?php

namespace App\Exports\Sheets;

use App\Exports\TextSafeValueBinder;
use App\Models\PaymentType;
use App\Models\StudyProgram;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Export;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithColumnFormatting;
use Maatwebsite\Excel\Concerns\WithCustomValueBinder;
use Maatwebsite\Excel\Concerns\WithStrictNullComparison;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class RingkasanSummarySheet extends TextSafeValueBinder implements Export, FromArray, ShouldAutoSize, WithColumnFormatting, WithCustomValueBinder, WithStrictNullComparison, WithStyles, WithTitle
{
    private array $boldRows = [1];

    public function __construct(private readonly Collection $reports) {}

    public function title(): string
    {
        return 'Ringkasan_Summary';
    }

    public function array(): array
    {
        $this->boldRows = [1];
        $rows = [['RINGKASAN JENIS PEMBAYARAN', 'Jumlah Item', 'Nominal Dilaporkan (Rp)', 'Nominal Terverifikasi (Rp)']];
        $itemTotals = [];
        foreach ($this->reports as $report) {
            foreach ($report->items as $item) {
                $id = $item->payment_type_id;
                $itemTotals[$id] ??= ['count' => 0, 'amount' => 0, 'verified' => 0];
                $itemTotals[$id]['count']++;
                $itemTotals[$id]['amount'] += (int) $item->amount;
                if ($report->status === 'VERIFIED') {
                    $itemTotals[$id]['verified'] += (int) $item->amount;
                }
            }
        }
        foreach (PaymentType::orderBy('id')->get() as $type) {
            $total = $itemTotals[$type->id] ?? ['count' => 0, 'amount' => 0, 'verified' => 0];
            $rows[] = [$type->name, $total['count'], $total['amount'], $total['verified']];
        }
        $this->boldRows[] = count($rows) + 1;
        $rows[] = ['TOTAL JENIS PEMBAYARAN', array_sum(array_column($itemTotals, 'count')), array_sum(array_column($itemTotals, 'amount')), array_sum(array_column($itemTotals, 'verified'))];
        $rows[] = ['', '', '', ''];
        $this->boldRows[] = count($rows) + 1;
        $rows[] = ['RINGKASAN FAKULTAS / PROGRAM STUDI', 'Jumlah Slip', 'Nominal Dilaporkan (Rp)', 'Nominal Terverifikasi (Rp)'];
        foreach (StudyProgram::with('faculty')->orderBy('faculty_id')->orderBy('id')->get() as $program) {
            $matching = $this->reports->where('study_program_id', $program->id);
            if ($matching->isNotEmpty()) {
                $rows[] = [($program->faculty?->code ?? '').' / '.$program->name.' ('.$program->degree.')', $matching->count(), (int) $matching->sum('total_amount'), (int) $matching->where('status', 'VERIFIED')->sum('total_amount')];
            }
        }
        $this->boldRows[] = count($rows) + 1;
        $rows[] = ['TOTAL FAKULTAS / PRODI', $this->reports->count(), (int) $this->reports->sum('total_amount'), (int) $this->reports->where('status', 'VERIFIED')->sum('total_amount')];
        $rows[] = ['', '', '', ''];
        $this->boldRows[] = count($rows) + 1;
        $rows[] = ['RINGKASAN STATUS', 'Jumlah Slip', 'Nominal Dilaporkan (Rp)', 'Nominal Terverifikasi (Rp)'];
        foreach (['PENDING', 'REVISED', 'REJECTED', 'VERIFIED'] as $status) {
            $matching = $this->reports->where('status', $status);
            $rows[] = [$status, $matching->count(), (int) $matching->sum('total_amount'), $status === 'VERIFIED' ? (int) $matching->sum('total_amount') : 0];
        }

        return $rows;
    }

    public function columnFormats(): array
    {
        return ['C' => '"Rp "#,##0', 'D' => '"Rp "#,##0'];
    }

    public function styles(Worksheet $sheet): array
    {
        $styles = [];
        foreach ($this->boldRows as $rowNum) {
            $styles[$rowNum] = [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '0D0E11']],
            ];
        }

        return $styles;
    }
}
