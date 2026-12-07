<?php

namespace Database\Seeders;

use App\Models\AcademicPeriod;
use App\Models\Faculty;
use App\Models\PaymentChannel;
use App\Models\PaymentReport;
use App\Models\PaymentReportItem;
use App\Models\PaymentType;
use App\Models\ReportLog;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Staff Users (RBAC: admin & verifier)
        $admin = User::updateOrCreate(
            ['email' => 'admin@unsap.ac.id'],
            [
                'name' => 'Drs. Hendra Wijaya, M.M.',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'is_active' => true,
            ]
        );

        $rina = User::updateOrCreate(
            ['email' => 'rina@unsap.ac.id'],
            [
                'name' => 'Rina Kusuma, S.E.',
                'password' => Hash::make('password'),
                'role' => 'verifier',
                'is_active' => true,
            ]
        );

        $budi = User::updateOrCreate(
            ['email' => 'budi@unsap.ac.id'],
            [
                'name' => 'Budi Santoso, A.Md.',
                'password' => Hash::make('password'),
                'role' => 'verifier',
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['email' => 'sari@unsap.ac.id'],
            [
                'name' => 'Sari Wulandari, S.Ak.',
                'password' => Hash::make('password'),
                'role' => 'verifier',
                'is_active' => false,
            ]
        );

        // 2. Academic Periods
        $activePeriod = AcademicPeriod::updateOrCreate(
            ['code' => '20261'],
            ['name' => '2026/2027 Ganjil', 'semester_type' => 'ganjil', 'is_active' => true, 'is_open_for_submission' => true]
        );
        AcademicPeriod::updateOrCreate(
            ['code' => '20252'],
            ['name' => '2025/2026 Genap', 'semester_type' => 'genap', 'is_active' => false, 'is_open_for_submission' => false]
        );
        AcademicPeriod::updateOrCreate(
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
            $faculties[$code] = Faculty::updateOrCreate(['code' => $code], ['name' => $name, 'is_active' => true]);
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
            ['FIB', 'SI-ING', 'Sastra Inggris', 'S1'],
            ['FEB', 'MNJ', 'Manajemen', 'S1'],
            ['FEB', 'AKT', 'Akuntansi', 'S1'],
            ['FEB', 'MM', 'Magister Manajemen', 'S2'],
            ['FISIP', 'AP', 'Administrasi Publik (Ilmu Administrasi Negara)', 'S1'],
            ['FISIP', 'MAP', 'Magister Administrasi Publik (Ilmu Administrasi)', 'S2'],
            ['FIKES', 'KEP', 'Ilmu Keperawatan', 'S1'],
            ['FIKES', 'KESMAS', 'Kesehatan Masyarakat', 'S1'],
            ['FIKES', 'NERS', 'Profesi Ners', 'Profesi'],
            ['FTI', 'MI', 'Manajemen Informatika', 'D3'],
            ['FTI', 'SI', 'Sistem Informasi', 'S1'],
            ['FTI', 'IF', 'Informatika (Teknik Informatika)', 'S1'],
        ];
        $prodis = [];
        foreach ($prodiData as [$facCode, $code, $name, $degree]) {
            $prodis[$code] = StudyProgram::updateOrCreate(
                ['faculty_id' => $faculties[$facCode]->id, 'code' => $code],
                ['name' => $name, 'degree' => $degree, 'is_active' => true]
            );
        }

        // 5. Exact 4 Bank BJB Payment Channels (PRD Section 3.2)
        $channelsData = [
            ['Teller Bank BJB', 'Slip Setoran Tunai / Kertas', 'teller'],
            ['BJB DIGI / DIGI Mobile', 'Aplikasi Mobile Banking BJB', 'digi'],
            ['ATM Bank BJB', 'Struk Transaksi ATM BJB', 'atm'],
            ['Transfer Antarbank ke Rekening BJB', 'BI-Fast / Virtual Account / Transfer Online', 'transfer'],
        ];
        $channels = [];
        foreach ($channelsData as [$channelName, $subtitle, $type]) {
            $channels[$type] = PaymentChannel::updateOrCreate(
                ['channel_type' => $type],
                ['bank_name' => 'Bank BJB', 'channel_name' => $channelName, 'subtitle' => $subtitle, 'is_active' => true]
            );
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
            $pt = PaymentType::updateOrCreate(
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
            $pt->faculties()->sync(array_map(fn ($fc) => $faculties[$fc]->id, $facCodes));
            $ptypes[$code] = $pt;
        }

        // 7. Seed Realistic Sample Reports & Private Bank BJB Slip Images (if empty)
        if (PaymentReport::count() > 0) {
            return;
        }

        $storeSampleSlip = function (string $filename, string $channelType, string $name, string $idNum, string $ref, string $date, int $amount, string $summary, bool $blurry = false): array {
            $svg = $this->generateSampleBjbSlipSvg($channelType, $name, $idNum, $ref, $date, $amount, $summary, $blurry);
            $path = "slips/20261/{$filename}";
            Storage::disk('local')->put($path, $svg);

            return [
                'path' => $path,
                'mime' => 'image/svg+xml',
                'size' => strlen($svg),
                'hash' => hash('sha256', $svg),
            ];
        };

        // Shared slip for 3-Layer Anti-Fraud demo (SPB-20261-848902 & SPB-20261-849215)
        $rakaSlip = $storeSampleSlip(
            'raka-bjb-digi-verified.svg', 'digi', 'Raka Pratama', '220660121088',
            'BJB-DIGI-20261124-90411', '2026-11-24', 2750000, 'UPP Ganjil'
        );

        $samples = [
            [
                'code' => 'SPB-20261-848902', 'fac' => 'FTI', 'prodi' => 'SI', 'ch' => 'digi',
                'id_type' => 'NIM', 'id_num' => '220660121088', 'name' => 'Raka Pratama', 'contact' => '0821-1904-8823',
                'ref' => 'BJB-DIGI-20261124-90411', 'date' => '2026-11-24', 'status' => 'VERIFIED',
                'verified_by' => $rina->id, 'verified_at' => now()->subDays(4), 'created_at' => now()->subDays(4)->subHours(3),
                'slip' => $rakaSlip,
                'items' => [['UPP_GANJIL', 2750000, 'Lunas UPP Semester 7']],
                'logs' => [
                    ['student', null, 'Raka Pratama', 'SUBMITTED', null, 'PENDING', 'Laporan slip BJB DIGI diterima sistem.', '103.144.22.18'],
                    ['staff', $rina->id, $rina->name, 'VERIFIED', 'PENDING', 'VERIFIED', 'Cocok dengan mutasi rekening koran Bank BJB.', '10.10.2.41'],
                ],
            ],
            [
                'code' => 'SPB-20261-848875', 'fac' => 'FIKES', 'prodi' => 'NERS', 'ch' => 'teller',
                'id_type' => 'NIM', 'id_num' => '210530220011', 'name' => 'Dewi Lestari', 'contact' => '0812-8834-1009',
                'ref' => 'BJB-TLR-261125-00215', 'date' => '2026-11-25', 'status' => 'VERIFIED',
                'verified_by' => $budi->id, 'verified_at' => now()->subDays(3), 'created_at' => now()->subDays(3)->subHours(2),
                'slip' => $storeSampleSlip('dewi-teller.svg', 'teller', 'Dewi Lestari', '210530220011', 'BJB-TLR-261125-00215', '2026-11-25', 6350000, 'PROFESI NERS + ANGKAT SUMPAH'),
                'items' => [['NERS', 5500000, 'Stase KMB & Anak'], ['SUMPAH', 850000, 'Angkat Sumpah Ners']],
                'logs' => [
                    ['student', null, 'Dewi Lestari', 'SUBMITTED', null, 'PENDING', 'Slip Teller KC Sumedang diterima.', '114.122.41.12'],
                    ['staff', $budi->id, $budi->name, 'VERIFIED', 'PENDING', 'VERIFIED', 'Validasi teller & stempel BJB cocok.', '10.10.2.45'],
                ],
            ],
            [
                'code' => 'SPB-20261-848840', 'fac' => 'FKIP', 'prodi' => 'PTM', 'ch' => 'digi',
                'id_type' => 'NIM', 'id_num' => '220140110052', 'name' => 'Fajar Nugraha', 'contact' => '0878-2219-4001',
                'ref' => 'BJB-DIGI-20261126-44102', 'date' => '2026-11-26', 'status' => 'VERIFIED',
                'verified_by' => $rina->id, 'verified_at' => now()->subDays(2), 'created_at' => now()->subDays(2)->subHours(2),
                'slip' => $storeSampleSlip('fajar-digi.svg', 'digi', 'Fajar Nugraha', '220140110052', 'BJB-DIGI-20261126-44102', '2026-11-26', 1200000, 'PPLTM + UAS'),
                'items' => [['PPLTM', 900000, 'SMK Negeri 1 Sumedang'], ['UAS', 300000, 'UAS Semester 7']],
                'logs' => [
                    ['student', null, 'Fajar Nugraha', 'SUBMITTED', null, 'PENDING', 'Resi BJB DIGI 2 item diterima.', '182.1.44.91'],
                    ['staff', $rina->id, $rina->name, 'VERIFIED', 'PENDING', 'VERIFIED', 'Nominal 2 item sesuai mutasi.', '10.10.2.41'],
                ],
            ],
            [
                'code' => 'SPB-20261-849190', 'fac' => 'FEB', 'prodi' => 'MNJ', 'ch' => 'atm',
                'id_type' => 'NIM', 'id_num' => '210320110077', 'name' => 'Dedi Kurniawan', 'contact' => '0852-7761-9032',
                'ref' => 'BJB-ATM-261127-7741', 'date' => '2026-11-27', 'status' => 'REJECTED',
                'rejection_reason' => 'Foto slip BJB buram/silau; Validasi teller tidak terlihat — Mohon foto ulang struk ATM dengan pencahayaan terang dan nomor referensi terbaca jelas.',
                'revision_count' => 1, 'verified_by' => $rina->id, 'verified_at' => now()->subDay(), 'created_at' => now()->subDay()->subHours(2),
                'slip' => $storeSampleSlip('dedi-atm-blur.svg', 'atm', 'Dedi Kurniawan', '210320110077', 'BJB-ATM-261127-7741', '2026-11-27', 1750000, 'SKRIPSI + DANA TAMBAHAN', true),
                'items' => [['SKRIPSI', 1500000, 'Bimbingan Skripsi'], ['DANA_TAMB', 250000, 'Biaya penjilidan & uji plagiasi']],
                'logs' => [
                    ['student', null, 'Dedi Kurniawan', 'SUBMITTED', null, 'PENDING', 'Struk ATM Bank BJB diterima.', '114.122.77.15'],
                    ['staff', $rina->id, $rina->name, 'REJECTED', 'PENDING', 'REJECTED', 'Foto slip BJB buram/silau; Validasi tidak terbaca.', '10.10.2.41'],
                ],
            ],
            [
                'code' => 'SPB-20261-849201', 'fac' => 'FTI', 'prodi' => 'IF', 'ch' => 'teller',
                'id_type' => 'NIM', 'id_num' => '240660121045', 'name' => 'Ahmad Fauzi', 'contact' => '0812-2345-6781',
                'ref' => 'BJB-TLR-261128-00412', 'date' => '2026-11-28', 'status' => 'REVISED',
                'revision_count' => 1, 'created_at' => now()->subHours(4),
                'slip' => $storeSampleSlip('ahmad-fauzi-rev1.svg', 'teller', 'Ahmad Fauzi', '240660121045', 'BJB-TLR-261128-00412', '2026-11-28', 3500000, 'UPP Ganjil + PRAKTEK + SKS (FTI)'),
                'items' => [['UPP_GANJIL', 2750000, 'Semester 5'], ['PRAKTEK', 350000, 'Lab Jaringan & Web'], ['SKS_FTI', 400000, '4 SKS (Konversi)']],
                'logs' => [
                    ['student', null, 'Ahmad Fauzi', 'SUBMITTED', null, 'PENDING', 'Laporan 3 item diterima.', '114.122.89.104'],
                    ['staff', $rina->id, $rina->name, 'REJECTED', 'PENDING', 'REJECTED', 'Slip terpotong di bagian nominal.', '10.10.2.41'],
                    ['student', null, 'Ahmad Fauzi', 'REVISED', 'REJECTED', 'REVISED', 'Revisi ke-1: Unggah ulang foto slip penuh & jelas.', '114.122.89.104'],
                ],
            ],
            [
                'code' => 'SPB-20261-849208', 'fac' => 'FIKES', 'prodi' => 'KEP', 'ch' => 'digi',
                'id_type' => 'NIM', 'id_num' => '230510110018', 'name' => 'Siti Nurhaliza', 'contact' => '0857-9811-4420',
                'ref' => 'BJB-DIGI-20261128-33190', 'date' => '2026-11-28', 'status' => 'PENDING',
                'locked_by' => $budi->id, 'locked_at' => now()->subMinutes(2), 'created_at' => now()->subHours(3),
                'slip' => $storeSampleSlip('siti-digi.svg', 'digi', 'Siti Nurhaliza', '230510110018', 'BJB-DIGI-20261128-33190', '2026-11-28', 3750000, 'UPP Ganjil + PBL 1'),
                'items' => [['UPP_GANJIL', 3100000, ''], ['PBL1', 650000, 'Praktik Klinik RSUD Sumedang']],
                'logs' => [
                    ['student', null, 'Siti Nurhaliza', 'SUBMITTED', null, 'PENDING', 'Resi BJB DIGI diterima.', '114.125.12.90'],
                ],
            ],
            [
                'code' => 'SPB-20261-849215', 'fac' => 'FTI', 'prodi' => 'SI', 'ch' => 'digi',
                'id_type' => 'NIM', 'id_num' => '220660121088', 'name' => 'Raka Pratama', 'contact' => '0821-1904-8823',
                'ref' => 'BJB-DIGI-20261124-90411', 'date' => '2026-11-24', 'status' => 'PENDING',
                'created_at' => now()->subHours(2),
                'slip' => $rakaSlip,
                'items' => [['UPP_GANJIL', 2750000, 'Indikasi duplikat 3 lapis']],
                'logs' => [
                    ['system', null, 'Anti-Fraud Engine', 'SUBMITTED', null, 'PENDING', 'Terdeteksi 3 Red Flag: SHA-256 identik, No. Ref duplikat, Item UPP Ganjil ganda.', '103.144.22.19'],
                ],
            ],
            [
                'code' => 'SPB-20261-849220', 'fac' => 'FKIP', 'prodi' => 'PGSD', 'ch' => 'transfer',
                'id_type' => 'PMB', 'id_num' => 'PMB-2026-0194', 'name' => 'Nabila Rahmawati', 'contact' => '0896-5401-2231',
                'ref' => 'BIFAST-BJB-88291044', 'date' => '2026-11-28', 'status' => 'PENDING',
                'created_at' => now()->subHour(),
                'slip' => $storeSampleSlip('nabila-pmb.svg', 'transfer', 'Nabila Rahmawati', 'PMB-2026-0194', 'BIFAST-BJB-88291044', '2026-11-28', 950000, 'PMB + PKKMB + JAKET'),
                'items' => [['PMB', 300000, 'Gelombang 2'], ['PKKMB', 450000, 'Peserta Maba'], ['JAKET', 200000, 'Ukuran M']],
                'logs' => [
                    ['student', null, 'Nabila Rahmawati', 'SUBMITTED', null, 'PENDING', 'Bukti transfer BI-Fast calon Maba diterima.', '180.244.11.55'],
                ],
            ],
            [
                'code' => 'SPB-20261-849231', 'fac' => 'FISIP', 'prodi' => 'AP', 'ch' => 'teller',
                'id_type' => 'NIM', 'id_num' => '230410110029', 'name' => 'Putri Amelia', 'contact' => '0813-4429-7710',
                'ref' => 'BJB-TLR-261128-00988', 'date' => '2026-11-28', 'status' => 'PENDING',
                'created_at' => now()->subMinutes(25),
                'slip' => $storeSampleSlip('putri-teller.svg', 'teller', 'Putri Amelia', '230410110029', 'BJB-TLR-261128-00988', '2026-11-28', 2900000, 'UPP Ganjil + UB'),
                'items' => [['UPP_GANJIL', 2400000, ''], ['UB', 500000, 'Cicilan UB Tahap 2']],
                'logs' => [
                    ['student', null, 'Putri Amelia', 'SUBMITTED', null, 'PENDING', 'Slip setoran Teller Bank BJB diterima.', '114.122.90.71'],
                ],
            ],
        ];

        foreach ($samples as $s) {
            $total = array_sum(array_column($s['items'], 1));
            $report = PaymentReport::create([
                'report_code' => $s['code'],
                'academic_period_id' => $activePeriod->id,
                'faculty_id' => $faculties[$s['fac']]->id,
                'study_program_id' => $prodis[$s['prodi']]->id,
                'payment_channel_id' => $channels[$s['ch']]->id,
                'identifier_type' => $s['id_type'],
                'student_identifier' => $s['id_num'],
                'student_name' => $s['name'],
                'student_contact' => $s['contact'],
                'reference_number' => $s['ref'],
                'payment_date' => $s['date'],
                'total_amount' => $total,
                'slip_file_path' => $s['slip']['path'],
                'slip_file_mime' => $s['slip']['mime'],
                'slip_file_size' => $s['slip']['size'],
                'slip_file_hash' => $s['slip']['hash'],
                'status' => $s['status'],
                'rejection_reason' => $s['rejection_reason'] ?? null,
                'revision_count' => $s['revision_count'] ?? 0,
                'verified_by' => $s['verified_by'] ?? null,
                'verified_at' => $s['verified_at'] ?? null,
                'locked_by' => $s['locked_by'] ?? null,
                'locked_at' => $s['locked_at'] ?? null,
                'created_at' => $s['created_at'] ?? now(),
                'updated_at' => $s['created_at'] ?? now(),
            ]);

            foreach ($s['items'] as [$ptCode, $amount, $notes]) {
                PaymentReportItem::create([
                    'payment_report_id' => $report->id,
                    'payment_type_id' => $ptypes[$ptCode]->id,
                    'amount' => $amount,
                    'notes' => $notes ?: null,
                ]);
            }

            foreach ($s['logs'] as [$actorType, $uid, $actorName, $action, $prev, $next, $notes, $ip]) {
                ReportLog::create([
                    'payment_report_id' => $report->id,
                    'actor_type' => $actorType,
                    'user_id' => $uid,
                    'actor_name' => $actorName,
                    'action' => $action,
                    'previous_status' => $prev,
                    'new_status' => $next,
                    'notes' => $notes,
                    'ip_address' => $ip,
                    'created_at' => $s['created_at'] ?? now(),
                ]);
            }
        }
    }

    private function generateSampleBjbSlipSvg(
        string $channelType,
        string $studentName,
        string $identifier,
        string $refNumber,
        string $paymentDate,
        int $totalAmount,
        string $itemsSummary,
        bool $blurry = false
    ): string {
        $e = fn (string $s) => htmlspecialchars($s, ENT_XML1 | ENT_QUOTES, 'UTF-8');
        $amtStr = 'Rp '.number_format($totalAmount, 0, ',', '.');
        $blurDef = $blurry ? '<defs><filter id="b"><feGaussianBlur stdDeviation="2.1"/></filter></defs>' : '';
        $gOpen = $blurry ? '<g filter="url(#b)">' : '<g>';
        $glare = $blurry ? '<polygon points="140,0 380,0 260,440 20,440" fill="white" opacity="0.42"/>' : '';

        if ($channelType === 'digi') {
            return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="420" height="600" viewBox="0 0 420 600">
{$blurDef}<rect width="420" height="600" rx="22" fill="#F3F5F8"/>{$gOpen}
<rect width="420" height="162" rx="22" fill="#005AA7"/><rect y="132" width="420" height="30" fill="#005AA7"/>
<text x="24" y="36" fill="#BAE6FD" font-family="sans-serif" font-size="13" font-weight="700">DIGI by bank bjb</text>
<circle cx="378" cy="34" r="14" fill="#F59E0B"/><text x="378" y="38" text-anchor="middle" fill="#0D0E11" font-family="sans-serif" font-size="10.5" font-weight="800">bjb</text>
<circle cx="210" cy="92" r="26" fill="#10B981"/><path d="M198 92 L206 100 L223 82" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
<text x="210" y="142" text-anchor="middle" fill="#FFF" font-family="sans-serif" font-size="16" font-weight="600">Transaksi Berhasil</text>
<rect x="20" y="178" width="380" height="392" rx="16" fill="#FFF" stroke="#E5E7EB"/>
<text x="210" y="210" text-anchor="middle" fill="#6F7380" font-family="sans-serif" font-size="11.5">TOTAL PEMBAYARAN</text>
<text x="210" y="244" text-anchor="middle" fill="#0D0E11" font-family="monospace" font-size="25" font-weight="700">{$e($amtStr)}</text>
<line x1="38" y1="264" x2="382" y2="264" stroke="#ECEEF2" stroke-dasharray="5,5"/>
<text x="38" y="294" fill="#6F7380" font-family="sans-serif" font-size="12">No. Referensi BJB</text><text x="382" y="294" text-anchor="end" fill="#0D0E11" font-family="monospace" font-size="12" font-weight="700">{$e($refNumber)}</text>
<text x="38" y="326" fill="#6F7380" font-family="sans-serif" font-size="12">Tanggal Transaksi</text><text x="382" y="326" text-anchor="end" fill="#0D0E11" font-family="sans-serif" font-size="12">{$e($paymentDate)} • 09:42 WIB</text>
<text x="38" y="358" fill="#6F7380" font-family="sans-serif" font-size="12">Rekening Tujuan</text><text x="382" y="358" text-anchor="end" fill="#005AA7" font-family="sans-serif" font-size="12" font-weight="700">UNSAP SUMEDANG (0012-9981-001)</text>
<text x="38" y="390" fill="#6F7380" font-family="sans-serif" font-size="12">Mahasiswa</text><text x="382" y="390" text-anchor="end" fill="#0D0E11" font-family="sans-serif" font-size="12" font-weight="600">{$e($studentName)}</text>
<text x="38" y="422" fill="#6F7380" font-family="sans-serif" font-size="12">NIM / No. Daftar</text><text x="382" y="422" text-anchor="end" fill="#0D0E11" font-family="monospace" font-size="12" font-weight="600">{$e($identifier)}</text>
<text x="38" y="454" fill="#6F7380" font-family="sans-serif" font-size="12">Berita</text><text x="382" y="454" text-anchor="end" fill="#3A3D46" font-family="sans-serif" font-size="11.5">{$e(substr($itemsSummary, 0, 34))}</text>
<rect x="38" y="484" width="344" height="64" rx="10" fill="#F4F7FC" stroke="#DBEAFE"/>
<text x="54" y="510" fill="#005AA7" font-family="sans-serif" font-size="11" font-weight="700">RESI ELEKTRONIK SAH — BANK BJB</text>
<text x="54" y="530" fill="#6F7380" font-family="monospace" font-size="10">PRIVATE STORAGE SIPABU UNSAP</text>
</g>{$glare}</svg>
SVG;
        }

        if ($channelType === 'atm') {
            $upperName = strtoupper(substr($studentName, 0, 22));

            return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="420" height="540" viewBox="0 0 420 540">
{$blurDef}<rect width="420" height="540" fill="#E6E7EC"/>{$gOpen}
<rect x="34" y="20" width="352" height="500" fill="#FCFBF9" stroke="#D1D5DB"/>
<text x="210" y="60" text-anchor="middle" fill="#111" font-family="monospace" font-size="19" font-weight="700">BANK BJB - ATM RECEIPT</text>
<text x="210" y="80" text-anchor="middle" fill="#555" font-family="monospace" font-size="11.5">CABANG SUMEDANG • TERM #SMD014</text>
<text x="54" y="108" fill="#444" font-family="monospace" font-size="11.5">========================================</text>
<text x="54" y="138" fill="#111" font-family="monospace" font-size="12.5">TANGGAL   : {$e($paymentDate)} 11:18:04</text>
<text x="54" y="164" fill="#111" font-family="monospace" font-size="12.5">NO. REF   : {$e($refNumber)}</text>
<text x="54" y="190" fill="#111" font-family="monospace" font-size="12.5">TUJUAN    : UNSAP SUMEDANG</text>
<text x="54" y="216" fill="#111" font-family="monospace" font-size="12.5">NO. REK   : 0012-9981-00100</text>
<text x="54" y="242" fill="#111" font-family="monospace" font-size="12.5">NIM/ID    : {$e($identifier)}</text>
<text x="54" y="268" fill="#111" font-family="monospace" font-size="12.5">NAMA      : {$e($upperName)}</text>
<text x="54" y="302" fill="#444" font-family="monospace" font-size="11.5">----------------------------------------</text>
<text x="54" y="336" fill="#111" font-family="monospace" font-size="15.5" font-weight="700">JUMLAH    : {$e($amtStr)}</text>
<text x="54" y="364" fill="#111" font-family="monospace" font-size="12.5">ADMIN     : Rp 0</text>
<text x="54" y="394" fill="#444" font-family="monospace" font-size="11.5">========================================</text>
<text x="210" y="432" text-anchor="middle" fill="#111" font-family="monospace" font-size="13" font-weight="700">STATUS: TRANSAKSI BERHASIL</text>
<text x="210" y="464" text-anchor="middle" fill="#666" font-family="monospace" font-size="10.5">SIMPAN STRUK INI SEBAGAI BUKTI SAH</text>
</g>{$glare}</svg>
SVG;
        }

        $headerSub = $channelType === 'transfer'
            ? 'BUKTI TRANSFER ANTARBANK / BI-FAST KE REKENING BJB'
            : 'SLIP SETORAN TUNAI / PEMBAYARAN PENDIDIKAN';

        return <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
{$blurDef}<rect width="640" height="400" rx="10" fill="#FFFDF9" stroke="#D5D8E0" stroke-width="2"/>{$gOpen}
<rect width="640" height="60" rx="10" fill="#005AA7"/><rect y="48" width="640" height="12" fill="#E3A008"/>
<text x="24" y="33" fill="#FFF" font-family="sans-serif" font-size="20" font-weight="800">bank bjb</text>
<text x="122" y="32" fill="#DBEAFE" font-family="sans-serif" font-size="12" font-weight="600">{$e($headerSub)}</text>
<text x="616" y="32" text-anchor="end" fill="#FDE68A" font-family="monospace" font-size="11.5" font-weight="700">KC SUMEDANG</text>
<rect x="22" y="76" width="372" height="220" rx="8" fill="#FFF" stroke="#E2E5EC"/>
<text x="36" y="100" fill="#6F7380" font-family="sans-serif" font-size="10.5" font-weight="600">REKENING PENERIMA</text>
<text x="36" y="120" fill="#0D0E11" font-family="sans-serif" font-size="13.5" font-weight="700">UNIVERSITAS SEBELAS APRIL (UNSAP)</text>
<text x="36" y="138" fill="#005AA7" font-family="monospace" font-size="12" font-weight="700">0012-9981-00100 (Bag. Keuangan)</text>
<line x1="36" y1="152" x2="380" y2="152" stroke="#ECEEF2"/>
<text x="36" y="174" fill="#6F7380" font-family="sans-serif" font-size="10.5">PENYETOR / MAHASISWA</text>
<text x="36" y="192" fill="#0D0E11" font-family="sans-serif" font-size="13" font-weight="700">{$e($studentName)}</text>
<text x="258" y="174" fill="#6F7380" font-family="sans-serif" font-size="10.5">NIM / PMB</text>
<text x="258" y="192" fill="#0D0E11" font-family="monospace" font-size="12.5" font-weight="700">{$e($identifier)}</text>
<text x="36" y="220" fill="#6F7380" font-family="sans-serif" font-size="10.5">RINCIAN PEMBAYARAN</text>
<text x="36" y="238" fill="#222" font-family="sans-serif" font-size="12">{$e(substr($itemsSummary, 0, 48))}</text>
<rect x="36" y="252" width="344" height="34" rx="6" fill="#FEF3C7" stroke="#FCD34D"/>
<text x="48" y="274" fill="#92400E" font-family="sans-serif" font-size="11.5" font-weight="700">TOTAL SETORAN:</text>
<text x="368" y="275" text-anchor="end" fill="#0D0E11" font-family="monospace" font-size="16" font-weight="800">{$e($amtStr)}</text>
<rect x="408" y="76" width="210" height="220" rx="8" fill="#F8FAFC" stroke="#E2E5EC"/>
<text x="422" y="98" fill="#005AA7" font-family="sans-serif" font-size="10.5" font-weight="700">VALIDASI TELLER / SISTEM</text>
<rect x="420" y="108" width="186" height="84" rx="6" fill="#EFF6FF" stroke="#93C5FD" stroke-dasharray="4,3"/>
<text x="430" y="128" fill="#1E3A8A" font-family="monospace" font-size="10.5" font-weight="700">VAL: {$e($refNumber)}</text>
<text x="430" y="146" fill="#1E3A8A" font-family="monospace" font-size="10.5">TGL: {$e($paymentDate)} 10:14</text>
<text x="430" y="164" fill="#1E3A8A" font-family="monospace" font-size="10.5">AMT: {$e($amtStr)}</text>
<text x="430" y="182" fill="#1E3A8A" font-family="monospace" font-size="9.5">TLR: 042-SMD • OK</text>
<circle cx="514" cy="244" r="32" fill="none" stroke="#005AA7" stroke-width="2" opacity="0.72"/>
<text x="514" y="241" text-anchor="middle" fill="#005AA7" font-family="sans-serif" font-size="8.5" font-weight="800" opacity="0.82">BANK BJB</text>
<text x="514" y="253" text-anchor="middle" fill="#005AA7" font-family="sans-serif" font-size="8" font-weight="700" opacity="0.82">LUNAS / SAH</text>
<text x="24" y="328" fill="#6F7380" font-family="sans-serif" font-size="10">Tanda Tangan Penyetor</text><line x1="24" y1="372" x2="180" y2="372" stroke="#C6C9D2"/>
<text x="230" y="328" fill="#6F7380" font-family="sans-serif" font-size="10">Paraf Teller Bank BJB</text><line x1="230" y1="372" x2="386" y2="372" stroke="#C6C9D2"/>
<text x="616" y="370" text-anchor="end" fill="#999DA9" font-family="monospace" font-size="9.5">ARSIP DIGITAL SIPABU UNSAP</text>
</g>{$glare}</svg>
SVG;
    }
}
