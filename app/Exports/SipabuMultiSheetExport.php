<?php

namespace App\Exports;

use App\Exports\Sheets\RekapPerSlipSheet;
use App\Exports\Sheets\RincianPerItemSheet;
use App\Exports\Sheets\RingkasanSummarySheet;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\Export;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class SipabuMultiSheetExport implements Export, WithMultipleSheets
{
    public function __construct(
        private readonly Collection $reports
    ) {}

    public function sheets(): array
    {
        return [
            new RekapPerSlipSheet($this->reports),
            new RincianPerItemSheet($this->reports),
            new RingkasanSummarySheet($this->reports),
        ];
    }
}
