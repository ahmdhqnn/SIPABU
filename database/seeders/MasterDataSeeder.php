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

        // Rekening diisi admin setelah diverifikasi; bank baru tetap nonaktif saat dipasang.
        foreach (PaymentChannel::DESTINATION_BANKS as $bank) {
            foreach ([
                'teller' => ['Teller '.$bank, 'Setoran melalui teller '.$bank],
                'digi' => ['Mobile / Internet Banking ke '.$bank, 'Transfer dari bank mana pun; bukti transaksi berhasil'],
                'atm' => ['Transfer ATM ke '.$bank, 'ATM bank mana pun; struk transaksi berhasil'],
                'transfer' => ['Transfer Bank ke '.$bank, 'Transfer sesama bank atau antarbank'],
            ] as $type => [$name, $subtitle]) {
                PaymentChannel::firstOrCreate(
                    ['bank_name' => $bank, 'channel_type' => $type],
                    ['channel_name' => $name, 'subtitle' => $subtitle, 'is_active' => in_array($bank, ['Bank BJB', 'Bank BNI'], true)]
                );
            }
        }

        // 6. Initial payment types and faculty restrictions
        $paymentTypesData = [
            ['PMB', 'PMB', [], true, false, null, 'Gunakan nomor pendaftaran PMB jika belum memiliki NIM.'],
            ['PKKMB', 'PKKMB / PRAPASKA', [], true, false, null, 'Gunakan NIM atau nomor pendaftaran PMB.'],
            ['JAKET', 'JAKET', [], true, false, null, 'Gunakan NIM atau nomor pendaftaran PMB.'],
            ['UB', 'UB', [], false, false, null, 'Uang Bangunan / Umum'],
            ['UPP_GANJIL', 'UPP Ganjil', [], false, false, 'ganjil', 'Untuk UPP semester ganjil. Periksa kesesuaian dengan periode aktif.'],
            ['UPP_GENAP', 'UPP Genap', [], false, false, 'genap', 'Untuk UPP semester genap. Periksa kesesuaian dengan periode aktif.'],
            ['PRAKTEK', 'PRAKTEK', [], false, false, null, 'Biaya praktikum / laboratorium'],
            ['UAS', 'UAS', [], false, false, null, 'Ujian Akhir Semester'],
            ['SP', 'SP', [], false, false, 'pendek', 'Semester Pendek / Antara'],
            ['UPN', 'UPN', [], false, false, null, 'Umum'],
            ['PBL1', 'PBL 1 / PBK 1', ['FIKES'], false, false, null, 'Pilih jika bukti mencantumkan PBL 1 atau PBK 1.'],
            ['PBL2', 'PBL 2 / PBK 2', ['FIKES'], false, false, null, 'Pilih jika bukti mencantumkan PBL 2 atau PBK 2.'],
            ['PPLK', 'PPLK / PPA', ['FKIP'], false, false, null, 'Pilih jika bukti mencantumkan PPLK atau PPA.'],
            ['PPLTM', 'PPLTM', ['FKIP'], false, false, null, 'Pilih jika bukti mencantumkan PPLTM.'],
            ['KKN', 'KKN / PBL 3', [], false, false, null, 'Kuliah Kerja Nyata / PBL 3'],
            ['SEMPRO', 'SEMINAR / SIDANG PROPOSAL', [], false, false, null, 'Tahap Tugas Akhir'],
            ['SKRIPSI', 'SKRIPSI / TESIS', [], false, false, null, 'Tahap Tugas Akhir (S1 / S2)'],
            ['FINALISASI', 'FINALISASI / KOMPREHENSIF / UJIAN LISAN', [], false, false, null, 'Tahap Ujian Akhir'],
            ['WISUDA', 'WISUDA', [], false, false, null, 'Kelulusan'],
            ['NERS', 'PROFESI NERS', ['FIKES'], false, false, null, 'Khusus: FIKES'],
            ['DANA_TAMB', 'DANA TAMBAHAN', [], false, true, null, 'Jelaskan keperluan pembayaran ini pada kolom keterangan.'],
            ['SUMPAH', 'ANGKAT SUMPAH', ['FIKES'], false, false, null, 'Khusus: FIKES'],
            ['LATKOM', 'LATIHAN KOMPETENSI', [], false, false, null, 'Umum / Prodi terkait'],
            ['SKS_FTI', 'SKS (Khusus Mahasiswa FTI)', ['FTI'], false, false, null, 'Isi jumlah SKS pada keterangan jika tercantum pada bukti pembayaran.'],
        ];
        $legacyHints = [
            'PMB' => 'Mendukung input No. Pendaftaran PMB (tanpa NIM)',
            'PKKMB' => 'Mendukung NIM atau No. Pendaftaran Maba',
            'JAKET' => 'Mendukung NIM atau No. Pendaftaran Maba',
            'UPP_GANJIL' => 'Terikat periode semester Ganjil',
            'UPP_GENAP' => 'Terikat periode semester Genap',
            'PBL1' => 'Default: FIKES (fleksibel via Master Data)',
            'PBL2' => 'Default: FIKES (fleksibel via Master Data)',
            'PPLK' => 'Default: FKIP (praktik keguruan/kependidikan)',
            'PPLTM' => 'Default: FKIP (praktik pendidikan teknik)',
            'DANA_TAMB' => 'Wajib mengisi kolom Keterangan Rincian',
            'SKS_FTI' => 'Khusus FTI; opsional isi jumlah SKS di keterangan',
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
            } elseif (isset($legacyHints[$code]) && $pt->note_hint === $legacyHints[$code]) {
                $pt->update(['note_hint' => $hint]);
            }
            $ptypes[$code] = $pt;
        }

    }
}
