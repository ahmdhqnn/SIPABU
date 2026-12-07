<?php

namespace Database\Seeders;

use App\Models\AcademicPeriod;
use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentType;
use App\Models\StudyProgram;
use Illuminate\Database\Seeder;

class MasterDataSeeder extends Seeder
{
    public function run(): void
    {
        // 2. Academic Periods
        $activePeriod = AcademicPeriod::firstOrCreate(
            ['code' => '20261'],
            ['name' => '2026/2027 Ganjil', 'semester_type' => 'ganjil', 'is_active' => false, 'is_open_for_submission' => false]
        );
        AcademicPeriod::firstOrCreate(
            ['code' => '20252'],
            ['name' => '2025/2026 Genap', 'semester_type' => 'genap', 'is_active' => false, 'is_open_for_submission' => false]
        );
        AcademicPeriod::firstOrCreate(
            ['code' => '20251'],
            ['name' => '2025/2026 Ganjil', 'semester_type' => 'ganjil', 'is_active' => false, 'is_open_for_submission' => false]
        );

        // 3. 6 Official Faculties of UNSAP (PRD Section 3.1)
        $facultiesData = [
            'FKIP' => 'Fakultas Keguruan dan Ilmu Pendidikan',
            'FIB' => 'Fakultas Ilmu Budaya',
            'FEB' => 'Fakultas Ekonomi dan Bisnis',
            'FISIP' => 'Fakultas Ilmu Sosial dan Ilmu Politik',
            'FIKES' => 'Fakultas Ilmu Kesehatan',
            'FTI' => 'Fakultas Teknologi Informasi',
        ];
        $faculties = [];
        foreach ($facultiesData as $code => $name) {
            $faculties[$code] = Faculty::firstOrCreate(['code' => $code], ['name' => $name, 'is_active' => true]);
        }

        // 4. Exact 19 Official Study Programs of UNSAP (PRD Section 3.1)
        $prodiData = [
            ['FKIP', 'PBSI', 'Pendidikan Bahasa dan Sastra Indonesia', 'S1'],
            ['FKIP', 'PMAT', 'Pendidikan Matematika', 'S1'],
            ['FKIP', 'PJKR', 'Pendidikan Jasmani, Kesehatan, dan Rekreasi (PJKR)', 'S1'],
            ['FKIP', 'PGPAUD', 'Pendidikan Guru Pendidikan Anak Usia Dini (PGPAUD)', 'S1'],
            ['FKIP', 'PGSD', 'Pendidikan Guru Sekolah Dasar (PGSD)', 'S1'],
            ['FKIP', 'PTM', 'Pendidikan Teknik Mesin', 'S1'],
            ['FKIP', 'MPMAT', 'Pendidikan Matematika', 'S2'],
            ['FKIP', 'MPBI', 'Pendidikan Bahasa Indonesia', 'S2'],
            ['FIB', 'SI-ING', 'Sastra Inggris', 'S1'],
            ['FEB', 'MNJ', 'Manajemen', 'S1'],
            ['FEB', 'AKT', 'Akuntansi', 'S1'],
            ['FEB', 'MM', 'Magister Manajemen', 'S2'],
            ['FISIP', 'AP', 'Administrasi Publik (Ilmu Administrasi Negara)', 'S1'],
            ['FISIP', 'MAP', 'Magister Administrasi Publik (Ilmu Administrasi)', 'S2'],
            ['FIKES', 'KEP', 'Ilmu Keperawatan', 'S1'],
            ['FIKES', 'KESMAS', 'Kesehatan Masyarakat', 'S1'],
            ['FIKES', 'NERS', 'Profesi Ners', 'Profesi'],
            ['FTI', 'SI', 'Sistem Informasi', 'S1'],
            ['FTI', 'IF', 'Informatika (Teknik Informatika)', 'S1'],
        ];
        $prodis = [];
        foreach ($prodiData as [$facCode, $code, $name, $degree]) {
            $prodis[$code] = StudyProgram::firstOrCreate(
                ['faculty_id' => $faculties[$facCode]->id, 'code' => $code],
                ['name' => $name, 'degree' => $degree, 'is_active' => true]
            );
        }

        // Bank tujuan berlaku untuk seluruh jenis pembayaran.
        foreach (['Bank BJB', 'Bank BNI'] as $bank) {
            foreach ([
                'teller' => ['Teller '.$bank, 'Setoran melalui teller '.$bank],
                'digi' => ['Mobile / Internet Banking ke '.$bank, 'Transfer dari bank mana pun; bukti transaksi berhasil'],
                'atm' => ['Transfer ATM ke '.$bank, 'ATM bank mana pun; struk transaksi berhasil'],
                'transfer' => ['Transfer Bank ke '.$bank, 'Transfer sesama bank atau antarbank'],
            ] as $type => [$name, $subtitle]) {
                PaymentChannel::firstOrCreate(
                    ['bank_name' => $bank, 'channel_type' => $type],
                    ['channel_name' => $name, 'subtitle' => $subtitle, 'is_active' => true]
                );
            }
        }

        // 6. Exact 24 Official Payment Types & Faculty Pivot Rules (PRD Section 3.3)
        $paymentTypesData = [
            ['PMB', 'PMB', [], true, false, null, 'Mendukung input No. Pendaftaran PMB (tanpa NIM)'],
            ['PKKMB', 'PKKMB / PRAPASKA', [], true, false, null, 'Mendukung NIM atau No. Pendaftaran Maba'],
            ['JAKET', 'JAKET', [], true, false, null, 'Mendukung NIM atau No. Pendaftaran Maba'],
            ['UB', 'UB', [], false, false, null, 'Uang Bangunan / Umum'],
            ['UPP_GANJIL', 'UPP Ganjil', [], false, false, 'ganjil', 'Terikat periode semester Ganjil'],
            ['UPP_GENAP', 'UPP Genap', [], false, false, 'genap', 'Terikat periode semester Genap'],
            ['PRAKTEK', 'PRAKTEK', [], false, false, null, 'Biaya praktikum / laboratorium'],
            ['UAS', 'UAS', [], false, false, null, 'Ujian Akhir Semester'],
            ['SP', 'SP', [], false, false, 'pendek', 'Semester Pendek / Antara'],
            ['UPN', 'UPN', [], false, false, null, 'Umum'],
            ['PBL1', 'PBL 1 / PBK 1', ['FIKES'], false, false, null, 'Default: FIKES (fleksibel via Master Data)'],
            ['PBL2', 'PBL 2 / PBK 2', ['FIKES'], false, false, null, 'Default: FIKES (fleksibel via Master Data)'],
            ['PPLK', 'PPLK / PPA', ['FKIP'], false, false, null, 'Default: FKIP (praktik keguruan/kependidikan)'],
            ['PPLTM', 'PPLTM', ['FKIP'], false, false, null, 'Default: FKIP (praktik pendidikan teknik)'],
            ['KKN', 'KKN / PBL 3', [], false, false, null, 'Kuliah Kerja Nyata / PBL 3'],
            ['SEMPRO', 'SEMINAR / SIDANG PROPOSAL', [], false, false, null, 'Tahap Tugas Akhir'],
            ['SKRIPSI', 'SKRIPSI / TESIS', [], false, false, null, 'Tahap Tugas Akhir (S1 / S2)'],
            ['FINALISASI', 'FINALISASI / KOMPREHENSIF / UJIAN LISAN', [], false, false, null, 'Tahap Ujian Akhir'],
            ['WISUDA', 'WISUDA', [], false, false, null, 'Kelulusan'],
            ['NERS', 'PROFESI NERS', ['FIKES'], false, false, null, 'Khusus: FIKES'],
            ['DANA_TAMB', 'DANA TAMBAHAN', [], false, true, null, 'Wajib mengisi kolom Keterangan Rincian'],
            ['SUMPAH', 'ANGKAT SUMPAH', ['FIKES'], false, false, null, 'Khusus: FIKES'],
            ['LATKOM', 'LATIHAN KOMPETENSI', [], false, false, null, 'Umum / Prodi terkait'],
            ['SKS_FTI', 'SKS (Khusus Mahasiswa FTI)', ['FTI'], false, false, null, 'Khusus FTI; opsional isi jumlah SKS di keterangan'],
        ];
        $ptypes = [];
        foreach ($paymentTypesData as [$code, $name, $facCodes, $allowPmb, $reqNotes, $semRule, $hint]) {
            $pt = PaymentType::firstOrCreate(
                ['code' => $code],
                [
                    'name' => $name,
                    'allow_registration_number' => $allowPmb,
                    'requires_notes' => $reqNotes,
                    'semester_rule' => $semRule,
                    'note_hint' => $hint,
                    'is_active' => true,
                ]
            );
            if ($pt->wasRecentlyCreated) {
                $pt->faculties()->sync(array_map(fn ($fc) => $faculties[$fc]->id, $facCodes));
            }
            $ptypes[$code] = $pt;
        }

    }
}
