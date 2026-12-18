<?php

namespace App\Services;

use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentType;
use App\Models\Student;
use App\Models\StudyProgram;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use PhpOffice\PhpSpreadsheet\Cell\Coordinate;
use PhpOffice\PhpSpreadsheet\Cell\DataType;
use PhpOffice\PhpSpreadsheet\Reader\Xlsx;
use PhpOffice\PhpSpreadsheet\Spreadsheet;

class MasterDataImport
{
    public const HEADERS = [
        'students' => ['nim', 'nama', 'kontak', 'kode_fakultas', 'kode_prodi', 'aktif'],
        'faculties' => ['kode', 'nama', 'aktif'],
        'study-programs' => ['kode_fakultas', 'kode', 'nama', 'jenjang', 'aktif'],
        'payment-types' => ['kode', 'nama', 'boleh_nomor_pmb', 'wajib_keterangan', 'semester', 'petunjuk', 'kode_fakultas', 'aktif'],
        'channels' => ['bank', 'metode', 'nama_kanal', 'nomor_rekening', 'pemilik_rekening', 'keterangan', 'aktif'],
    ];

    public function template(string $type): Spreadsheet
    {
        abort_unless(isset(self::HEADERS[$type]), 404);
        $book = new Spreadsheet;
        $sheet = $book->getActiveSheet()->setTitle('Data');
        $sheet->fromArray(self::HEADERS[$type]);
        $last = Coordinate::stringFromColumnIndex(count(self::HEADERS[$type]));
        $sheet->getStyle("A2:{$last}1001")->getNumberFormat()->setFormatCode('@');
        $sheet->getStyle("A1:{$last}1")->getFont()->setBold(true);
        $sheet->freezePane('A2');
        foreach (range(1, count(self::HEADERS[$type])) as $column) {
            $sheet->getColumnDimension(Coordinate::stringFromColumnIndex($column))->setWidth(24);
        }
        $guide = $book->createSheet()->setTitle('Panduan');
        $guide->fromArray(array_map(fn ($line) => [$line], [
            'Isi lembar Data mulai baris 2. Jangan ubah nama atau urutan kolom. Maksimal 1.000 baris per berkas.',
            'Impor menambahkan data baru, kecuali rekening: bank dan metode yang sama akan diperbarui.',
            'Semua baris diperiksa sebelum disimpan. Jika ada kesalahan, tidak ada data yang ditambahkan.',
            'Kolom aktif, boleh_nomor_pmb, wajib_keterangan: isi 1 (ya) atau 0 (tidak).',
            'Pertahankan format Teks untuk NIM, nomor kontak, dan nomor rekening agar angka nol di depan tidak hilang.',
            'Mahasiswa: nim, nama, kode_fakultas, kode_prodi, aktif wajib diisi. Kontak boleh kosong.',
            'Fakultas: kode, nama, aktif wajib diisi. Prodi: kode_fakultas, kode, nama, jenjang, aktif wajib diisi.',
            'Jenjang: D3, S1, S2, atau Profesi. Kode fakultas dan prodi harus sudah terdaftar (lihat Referensi).',
            'Jenis pembayaran: kode, nama, boleh_nomor_pmb, wajib_keterangan, aktif wajib diisi.',
            'Semester: ganjil, genap, pendek, atau kosong (semua semester). Petunjuk boleh kosong.',
            'Jenis pembayaran: kode_fakultas boleh kosong (semua fakultas), atau beberapa kode dipisahkan koma.',
            'Rekening: bank (Bank BJB / Bank BNI / Bank BRI / Bank BSI), metode (teller / digi / atm / transfer), nama_kanal, nomor_rekening, pemilik_rekening, aktif wajib diisi.',
            'Rekening: keterangan boleh kosong. Kombinasi bank dan metode yang sama akan diperbarui. Periksa sebelum impor.',
            'Jangan gunakan rumus. Data harus berupa nilai teks biasa.',
        ]));
        $guide->getColumnDimension('A')->setWidth(120);
        $guide->getStyle('A1:A14')->getAlignment()->setWrapText(true);
        foreach (range(1, 14) as $row) {
            $guide->getRowDimension($row)->setRowHeight(36);
        }
        $ref = $book->createSheet()->setTitle('Referensi');
        $ref->fromArray([['kode_fakultas', 'nama_fakultas', 'kode_prodi', 'nama_prodi']]);
        $row = 2;
        foreach (Faculty::with('studyPrograms')->orderBy('code')->get() as $faculty) {
            foreach ($faculty->studyPrograms->isEmpty() ? [null] : $faculty->studyPrograms as $program) {
                foreach ([$faculty->code, $faculty->name, $program?->code ?? '', $program?->name ?? ''] as $col => $value) {
                    $ref->setCellValueExplicit([$col + 1, $row], $value, DataType::TYPE_STRING);
                }
                $row++;
            }
        }
        foreach (['A', 'B', 'C', 'D'] as $col) {
            $ref->getColumnDimension($col)->setWidth(30);
        }
        $book->setActiveSheetIndex(0);

        return $book;
    }

    public function import(string $type, string $path): int
    {
        abort_unless(isset(self::HEADERS[$type]), 404);
        $zip = new \ZipArchive;
        if ($zip->open($path) !== true) {
            $this->fail('Berkas Excel tidak dapat dibaca. Gunakan templat .xlsx.');
        }
        try {
            $size = 0;
            for ($i = 0; $i < $zip->numFiles; $i++) {
                $size += $zip->statIndex($i)['size'];
            }
            if ($size > 20 * 1024 * 1024 || $zip->numFiles > 500) {
                $this->fail('Isi berkas terlalu besar. Pisahkan data menjadi beberapa berkas.');
            }
        } finally {
            $zip->close();
        }
        $reader = new Xlsx;
        try {
            $info = collect($reader->listWorksheetInfo($path))->firstWhere('worksheetName', 'Data');
            if (! $info || $info['totalRows'] > 1001 || $info['totalColumns'] !== count(self::HEADERS[$type])) {
                $this->fail('Gunakan lembar Data dari templat, maksimal 1.000 baris, dengan kolom yang sesuai.');
            }
            $reader->setLoadSheetsOnly('Data');
            $book = $reader->load($path);
        } catch (ValidationException $e) {
            throw $e;
        } catch (\Throwable $e) {
            $this->fail('Berkas Excel tidak dapat dibaca. Unduh templat lalu simpan kembali sebagai .xlsx.');
        }
        try {
            $sheet = $book->getSheetByName('Data');
            $rows = [];
            for ($row = 1; $row <= $info['totalRows']; $row++) {
                $values = [];
                foreach (self::HEADERS[$type] as $col => $name) {
                    $cell = $sheet->getCell([$col + 1, $row]);
                    if ($cell->getDataType() === DataType::TYPE_FORMULA) {
                        $this->fail("Baris {$row}: rumus tidak diperbolehkan. Gunakan nilai teks biasa.");
                    }
                    if (in_array($name, ['nim', 'nomor_rekening', 'kontak']) && $cell->getValue() !== null && $cell->getDataType() !== DataType::TYPE_STRING) {
                        $this->fail("Baris {$row}: kolom {$name} harus berformat Teks agar angka tetap utuh.");
                    }
                    $values[$name] = trim((string) $cell->getValue());
                }
                if ($row === 1) {
                    if (array_values($values) !== self::HEADERS[$type]) {
                        $this->fail('Nama atau urutan kolom tidak sesuai templat.');
                    }

                    continue;
                }
                if (count(array_filter($values, fn ($value) => $value !== '')) === 0) {
                    continue;
                }
                $rows[$row] = $values;
            }
            if (! $rows) {
                $this->fail('Lembar Data belum berisi data.');
            }
            // Validate and insert in one transaction so duplicate rows also roll back the entire file.
            DB::transaction(function () use ($type, $rows) {
                $seen = [];
                foreach ($rows as $row => $values) {
                    if ($type === 'channels') {
                        $key = $values['bank'].'|'.$values['metode'];
                        if (isset($seen[$key])) {
                            $this->fail("Baris {$row}: bank dan metode berulang dalam berkas.");
                        }
                        $seen[$key] = true;
                    }
                    $this->insert($type, $values, $row);
                }
            });

            return count($rows);
        } finally {
            $book->disconnectWorksheets();
        }
    }

    private function insert(string $type, array $v, int $row): void
    {
        if ($type === 'channels' && isset($v['nomor_rekening'])) {
            $v['nomor_rekening'] = preg_replace('/[ .-]/', '', $v['nomor_rekening']);
        }
        $required = ['required', 'string'];
        $rules = ['aktif' => ['required', Rule::in(['0', '1'])]];
        if ($type !== 'channels') {
            $rules['nama'] = [...$required, 'max:150'];
        }
        if (in_array($type, ['faculties', 'study-programs', 'payment-types'])) {
            $v['kode'] = strtoupper($v['kode']);
            $rules['kode'] = [...$required, $type === 'payment-types' ? 'max:40' : 'max:20'];
        }
        $rules += match ($type) {
            'students' => ['nim' => [...$required, 'max:40', 'unique:students,identifier'], 'kontak' => ['nullable', 'string', 'max:30'], 'kode_fakultas' => [...$required, 'exists:faculties,code'], 'kode_prodi' => [...$required, 'max:20']],
            'faculties' => [],
            'study-programs' => ['kode_fakultas' => [...$required, 'exists:faculties,code'], 'jenjang' => ['required', Rule::in(['D3', 'S1', 'S2', 'Profesi'])]],
            'payment-types' => ['boleh_nomor_pmb' => ['required', Rule::in(['0', '1'])], 'wajib_keterangan' => ['required', Rule::in(['0', '1'])], 'semester' => ['nullable', Rule::in(['ganjil', 'genap', 'pendek'])], 'petunjuk' => ['nullable', 'string', 'max:255'], 'kode_fakultas' => ['nullable', 'string', 'max:500']],
            'channels' => ['bank' => ['required', Rule::in(PaymentChannel::DESTINATION_BANKS)], 'metode' => ['required', Rule::in(PaymentChannel::METHODS)], 'nama_kanal' => [...$required, 'max:100'], 'nomor_rekening' => ['required', 'regex:/^[0-9]{5,40}$/'], 'pemilik_rekening' => [...$required, 'max:150'], 'keterangan' => ['nullable', 'string', 'max:255']],
        };
        if ($type === 'faculties') {
            $rules['kode'][] = 'unique:faculties,code';
        }
        if ($type === 'payment-types') {
            $rules['kode'][] = 'unique:payment_types,code';
        }
        $validator = Validator::make($v, $rules, [
            'required' => 'Kolom :attribute wajib diisi.',
            'string' => 'Kolom :attribute harus berupa teks.',
            'max' => 'Kolom :attribute maksimal :max karakter.',
            'unique' => 'Nilai pada kolom :attribute sudah terdaftar.',
            'exists' => 'Nilai pada kolom :attribute belum terdaftar.',
            'in' => 'Nilai pada kolom :attribute tidak sesuai pilihan pada lembar Panduan.',
            'regex' => 'Kolom :attribute harus berisi 5 sampai 40 angka.',
        ]);
        if ($validator->fails()) {
            $this->fail("Baris {$row}: ".$validator->errors()->first());
        }
        $active = ['is_active' => $v['aktif'] === '1'];
        $faculty = isset($v['kode_fakultas']) && in_array($type, ['students', 'study-programs']) ? Faculty::where('code', $v['kode_fakultas'])->firstOrFail() : null;
        if ($type === 'students') {
            $programs = StudyProgram::where('faculty_id', $faculty->id)->where('code', $v['kode_prodi'])->get();
            if ($programs->count() !== 1) {
                $this->fail("Baris {$row}: kode prodi tidak ditemukan atau tidak unik dalam fakultas tersebut.");
            }
            Student::create($active + ['identifier' => $v['nim'], 'name' => $v['nama'], 'contact' => $v['kontak'] ?: null, 'study_program_id' => $programs->first()->id]);
        } elseif ($type === 'faculties') {
            Faculty::create($active + ['code' => $v['kode'], 'name' => $v['nama']]);
        } elseif ($type === 'study-programs') {
            if (StudyProgram::where('faculty_id', $faculty->id)->where('code', $v['kode'])->exists()) {
                $this->fail("Baris {$row}: kode prodi sudah terdaftar dalam fakultas tersebut.");
            }
            StudyProgram::create($active + ['faculty_id' => $faculty->id, 'code' => $v['kode'], 'name' => $v['nama'], 'degree' => $v['jenjang']]);
        } elseif ($type === 'payment-types') {
            $codes = array_values(array_unique(array_filter(array_map('trim', explode(',', $v['kode_fakultas'])))));
            $ids = Faculty::whereIn('code', $codes)->pluck('id');
            if ($ids->count() !== count($codes)) {
                $this->fail("Baris {$row}: terdapat kode fakultas yang belum terdaftar.");
            }
            $payment = PaymentType::create($active + ['code' => $v['kode'], 'name' => $v['nama'], 'allow_registration_number' => $v['boleh_nomor_pmb'] === '1', 'requires_notes' => $v['wajib_keterangan'] === '1', 'semester_rule' => $v['semester'] ?: null, 'note_hint' => $v['petunjuk'] ?: null]);
            $payment->faculties()->sync($ids);
        } else {
            PaymentChannel::updateOrCreate(['bank_name' => $v['bank'], 'channel_type' => $v['metode']], $active + ['channel_name' => $v['nama_kanal'], 'account_number' => $v['nomor_rekening'], 'account_holder' => $v['pemilik_rekening'], 'subtitle' => $v['keterangan'] ?: null]);
        }
    }

    private function fail(string $message): never
    {
        throw ValidationException::withMessages(['file' => $message]);
    }
}
