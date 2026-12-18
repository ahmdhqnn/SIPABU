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

class RekapPerSlipSheet extends TextSafeValueBinder implements Export, FromArray, ShouldAutoSize, WithColumnFormatting, WithCustomValueBinder, WithFreezePane, WithHeadings, WithStrictNullComparison, WithStyles, WithTitle
{
    public function __construct(private readonly Collection $reports) {}

    public function title(): string
    {
        return 'Rekap_Per_Slip';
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
            'Metode & Bank Tujuan',
            'No. Referensi Transaksi',
            'NIM / No. Daftar',
            'Nama Mahasiswa',
            'Fakultas',
            'Prodi',
            'Ringkasan Jenis Bayar',
            'Total Nominal (Rp)',
            'Status',
            'Verifikator',
            'Waktu Verifikasi',
        ];
    }

    public function array(): array
    {
        return $this->reports->values()->map(fn ($r, $idx) => [
            $idx + 1,
            $r->report_code,
            $r->payment_date?->format('Y-m-d') ?? '-',
            $r->channel_snapshot['channel_name'] ?? $r->paymentChannel?->channel_name ?? '-',
            $r->reference_number,
            $r->student_identifier,
            $r->student_name,
            $r->faculty?->code ?? '-',
            $r->studyProgram?->name ?? '-',
            $r->items->map(fn ($i) => $i->paymentType?->name)->filter()->implode(' + '),
            (int) $r->total_amount,
            $r->status,
            $r->verifier?->name ?? '-',
            $r->verified_at?->format('Y-m-d H:i') ?? '-',
        ])->all();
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
