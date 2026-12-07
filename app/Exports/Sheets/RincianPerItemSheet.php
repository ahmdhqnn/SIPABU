<?php

namespace App\Exports\Sheets;

use App\Exports\TextSafeValueBinder;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Export;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithColumnFormatting;
use Maatwebsite\Excel\Concerns\WithCustomValueBinder;
use Maatwebsite\Excel\Concerns\WithFreezePane;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStrictNullComparison;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class RincianPerItemSheet extends TextSafeValueBinder implements Export, FromArray, ShouldAutoSize, WithColumnFormatting, WithCustomValueBinder, WithFreezePane, WithHeadings, WithStrictNullComparison, WithStyles, WithTitle
{
    public function __construct(private readonly Collection $reports) {}

    public function title(): string
    {
        return 'Rincian_Per_Item';
    }

    public function freezePane(): string
    {
        return 'A2';
    }

    public function headings(): array
    {
        return [
            'No',
            'Kode Lapor',
            'Tanggal Bayar',
            'Periode Akademik',
            'NIM / No. Daftar',
            'Nama Mahasiswa',
            'Fakultas',
            'Prodi',
            'Jenis Pembayaran',
            'Keterangan Item',
            'Nominal Item (Rp)',
            'No. Referensi Transaksi',
            'Status',
            'Waktu Verifikasi',
        ];
    }

    public function array(): array
    {
        $rows = [];
        $no = 1;
        foreach ($this->reports as $r) {
            foreach ($r->items as $item) {
                $rows[] = [
                    $no++,
                    $r->report_code,
                    $r->payment_date?->format('Y-m-d') ?? '-',
                    $r->academicPeriod?->name ?? '-',
                    $r->student_identifier,
                    $r->student_name,
                    $r->faculty?->code ?? '-',
                    $r->studyProgram?->name ?? '-',
                    $item->paymentType?->name ?? '-',
                    $item->notes ?? '-',
                    (int) $item->amount,
                    $r->reference_number,
                    $r->status,
                    $r->verified_at?->format('Y-m-d H:i') ?? '-',
                ];
            }
        }

        return $rows;
    }

    public function columnFormats(): array
    {
        return ['K' => '"Rp "#,##0'];
    }

    public function styles(Worksheet $sheet): array
    {
        return [
            1 => [
                'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
                'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '0D0E11']],
            ],
        ];
    }
}
