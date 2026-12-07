<?php

namespace App\Exports\Sheets;

use App\Models\PaymentType;
use App\Models\StudyProgram;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Export;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithColumnFormatting;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class RingkasanSummarySheet implements Export, FromArray, ShouldAutoSize, WithColumnFormatting, WithStyles, WithTitle
{
    private array $boldRows = [1];

    public function __construct(private readonly Collection $reports) {}

    public function title(): string
    {
        return 'Ringkasan_Summary';
    }

    public function array(): array
    {
        $rows = [
            ['RINGKASAN PER JENIS PEMBAYARAN (24 POS BIAYA)', 'Jumlah Item', 'Total Nominal (Rp)'],
        ];

        $allTypes = PaymentType::orderBy('id')->get();
        $grandTypeCount = 0;
        $grandTypeAmount = 0;

        foreach ($allTypes as $pt) {
            $cnt = 0;
            $sum = 0;
            foreach ($this->reports as $r) {
                foreach ($r->items as $it) {
                    if ($it->payment_type_id === $pt->id) {
                        $cnt++;
                        $sum += (int) $it->amount;
                    }
                }
            }
            $grandTypeCount += $cnt;
            $grandTypeAmount += $sum;
            $rows[] = [$pt->name, $cnt, $sum];
        }

        $this->boldRows[] = count($rows) + 1;
        $rows[] = ['TOTAL KESELURUHAN JENIS PEMBAYARAN', $grandTypeCount, $grandTypeAmount];
        $rows[] = ['', '', ''];

        $this->boldRows[] = count($rows) + 1;
        $rows[] = ['RINGKASAN PER FAKULTAS / PROGRAM STUDI', 'Jumlah Slip', 'Total Nominal (Rp)'];

        $allProdis = StudyProgram::with('faculty')->orderBy('faculty_id')->orderBy('id')->get();
        $grandProdiCount = 0;
        $grandProdiAmount = 0;

        foreach ($allProdis as $pr) {
            $matching = $this->reports->where('study_program_id', $pr->id);
            if ($matching->isNotEmpty()) {
                $sum = (int) $matching->sum('total_amount');
                $cnt = $matching->count();
                $grandProdiCount += $cnt;
                $grandProdiAmount += $sum;
                $rows[] = [($pr->faculty?->code ?? '').' — '.$pr->name.' ('.$pr->degree.')', $cnt, $sum];
            }
        }

        $this->boldRows[] = count($rows) + 1;
        $rows[] = ['TOTAL KESELURUHAN FAKULTAS / PRODI', $grandProdiCount, $grandProdiAmount];

        return $rows;
    }

    public function columnFormats(): array
    {
        return ['C' => '"Rp "#,##0'];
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
