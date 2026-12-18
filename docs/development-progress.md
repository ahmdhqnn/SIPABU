# Progres SIPABU

## Sasaran

Mahasiswa atau calon mahasiswa mengirim bukti pembayaran dari ponsel, memperoleh kode lapor, memeriksa status, dan memperbaiki laporan yang ditolak. Petugas mencocokkan bukti dengan transaksi bank, lalu memberi keputusan yang tercatat. Tampilan mengikuti komponen dan token desain minimalis yang sudah ada.

## Kajian awal, 7 Desember 2026

| Kebutuhan Upi | Kondisi awal | Pekerjaan |
| --- | --- | --- |
| QR menuju formulir | Generator QR tersedia | Periksa alamat dan penggunaan dari ponsel |
| Identitas NIM atau PMB | Tersedia | Tegakkan aturan PMB dan master aktif di server |
| 24 jenis pembayaran | Semua tersedia di seeder | Uji daftar dan pembatasan fakultas; tarif tidak ditentukan aplikasi |
| Satu slip, beberapa pos biaya | Tersedia | Cocokkan jumlah rincian dengan nominal yang diketik dari slip |
| Unggah slip | Penyimpanan privat, batas 2 MB | Tangani kegagalan penyimpanan dan transaksi |
| Kode lapor dan status | Tersedia | Tutup akses halaman sukses dengan kode saja; batasi pencarian |
| Revisi laporan | Hanya referensi, tanggal, berkas | Lengkapi koreksi rincian; cegah revisi bersamaan |
| Verifikasi banyak petugas | Kunci 10 menit tersedia | Cegah pengambilalihan kunci aktif oleh petugas lain |
| Rekap keuangan | Excel tiga lembar tersedia | Lindungi sel teks dan nol awal identitas; pisahkan nominal terverifikasi |
| Pemasangan operasional | README bawaan Laravel | Pisahkan demo, akun awal aman, panduan pemasangan dan uji penerimaan |

## Keputusan produk

- SIPABU mencatat pelaporan dan hasil pemeriksaan bukti. Aplikasi belum membaca mutasi bank atau memperbarui SIAKAD secara otomatis.
- Petugas wajib mencocokkan mutasi bank sebelum menyetujui. Peringatan duplikasi adalah bahan pemeriksaan, bukan vonis kecurangan.
- Nominal selalu diisi sesuai slip. Paket formulir tidak boleh mengisi tarif contoh.
- Kode lapor dan NIM/nomor PMB dipakai bersama untuk pencarian. Berkas slip hanya dapat dibuka petugas aktif.
- Data fakultas, prodi, bank, aturan jenis pembayaran, SLA, dan retensi dalam PRD merupakan rancangan awal yang perlu dicocokkan pihak kampus. Daftar 24 jenis dari Upi menjadi acuan fitur.
- Notifikasi WhatsApp/email, integrasi bank, dan pembukaan KRS otomatis menunggu saluran serta kontrak integrasi resmi.

## Urutan pengerjaan

1. [x] Baca kebutuhan, PRD, rute, formulir, model, layanan, seeder, dan pengujian awal.
2. [x] Perbaiki akses publik, CAPTCHA, akun aktif, dan kunci pemeriksaan.
3. [x] Lengkapi validasi nominal, master aktif, PMB, serta revisi.
4. [x] Pisahkan data demo dan siapkan pemasangan tanpa kata sandi bawaan.
5. [x] Periksa rekap, antrean, dan ketepatan bahasa status.
6. [x] Jalankan regresi backend, pemeriksaan tipe, build, audit dependensi, dan tinjauan browser lokal.
7. [x] Catat hasil akhir dan kebutuhan uji kampus sebelum digunakan.

## Batas verifikasi

Belum ada akses ke server kampus, mutasi bank, API SIAKAD, perangkat pemindai QR, atau persetujuan SOP. Hasil lokal tidak membuktikan kesiapan fasilitas tersebut. Status implementasi adalah siap uji penerimaan kampus, dengan konfigurasi produksi dan keputusan operasional yang masih harus dipenuhi.

## Koreksi master berdasarkan sumber UNSAP

[Portal PMB UNSAP](https://pmbv2.unsap.ac.id/) yang diperiksa pada 7 Desember 2026 mencantumkan delapan prodi FKIP, termasuk S2 Pendidikan Bahasa Indonesia, dan dua prodi FTI, yaitu Sistem Informasi serta Informatika. Data awal diperbaiki dengan menambahkan S2 Pendidikan Bahasa Indonesia dan tidak lagi membuat D3 Manajemen Informatika pada pemasangan baru. Jumlah awal UNSAP tetap 19 prodi. Dua prodi STAI pada portal bersama tersebut berada di luar lingkup SIPABU UNSAP.

Seeder tidak menghapus prodi D3 yang sudah ada pada pemasangan lama. Mahasiswa angkatan lama mungkin masih perlu melapor; keputusan penonaktifan menunggu konfirmasi kampus. Nama prodi dan pembatasan pembayaran tetap harus diperiksa keuangan sebelum pilot.

Portal yang sama menyebut Bank BJB untuk pendaftaran online. Informasi tersebut mendukung pilihan awal kanal PMB, tetapi belum membuktikan bahwa semua 24 jenis pembayaran hanya memakai bank tersebut. Nomor rekening contoh pada ilustrasi publik dihapus agar tidak disalahartikan sebagai tujuan transfer. Tidak ada tarif PMB dari situs yang dimasukkan otomatis ke formulir.

## Hasil implementasi

- Halaman sukses memerlukan akses sesi pengirim. Cek status memerlukan kode dan identitas yang cocok; akses berlaku 30 menit. NIM tidak dimasukkan ke URL atau QR yang diterbitkan aplikasi.
- Turnstile memakai widget dan pemeriksaan server. Token buatan ditolak di produksi; gangguan layanan memberi pesan gagal. Mode pengembangan diberi penanda jelas.
- Batas pelaporan mempertimbangkan Wi-Fi kampus: lima permintaan per identitas/IP dalam sepuluh menit, dan 120 gabungan per IP. Pencarian memiliki pembatasan tersendiri.
- Validasi server memeriksa master aktif, kesesuaian prodi/fakultas, aturan PMB, jenis khusus fakultas, catatan wajib, item ganda, MIME, tanggal, serta kesamaan total rincian dan nominal slip.
- Kunci pengiriman unik mencegah laporan ganda dari pengiriman ulang formulir yang sama. Kegagalan transaksi membersihkan berkas baru; kegagalan penyimpanan tidak menghasilkan laporan sukses.
- Revisi dapat memperbaiki identitas dan rincian pembayaran. Status dan batas revisi diperiksa di dalam transaksi; data dan slip lama disimpan. Petugas dapat membuka versi sebelumnya dari riwayat laporan.
- Kunci aktif tidak dapat direbut. Berpindah laporan melepas kunci sebelumnya; tombol lepas kunci tidak lagi memicu penguncian ulang pada halaman yang sama. Keputusan menolak tampilan revisi yang sudah kedaluwarsa.
- Persetujuan memerlukan konfirmasi pencocokan mutasi bank. Bahasa status dan dokumen tidak menyatakan bahwa seluruh tagihan lunas atau KRS otomatis terbuka.
- Antrean dibagi per 25 laporan. Dashboard menghitung nominal terverifikasi. Excel membedakan nominal dilaporkan dan terverifikasi, mempertahankan nol awal serta angka nol, dan menyimpan teks sebagai teks agar tidak menjadi rumus.
- Seeder utama hanya menambah master yang belum ada, termasuk mempertahankan cakupan fakultas yang diatur admin. Demo dipisahkan dan dilarang di produksi. Admin awal dibuat lewat perintah dengan kata sandi pilihan sendiri; reset tidak menampilkan kata sandi pada notifikasi.
- Tersedia pemeriksa kesiapan, backup SQLite dengan manifest integritas, jadwal backup yang harus diaktifkan pengelola, panduan operasi, dan skenario penerimaan. MySQL/PostgreSQL memerlukan backup native dari pengelola server.
- Bootstrap pengujian menolak basis data di luar SQLite memori atau nama basis data khusus uji sebelum proses refresh dimulai.

## Bukti pengujian lokal, 7 Desember 2026

| Pemeriksaan | Hasil |
| --- | --- |
| Suite backend pada SQLite memori | 34 tes dan 337 assertion lulus; regresi meliputi akses, transaksi, revisi, kunci, nominal, akun, ekspor, dan backup |
| Suite backend pada MySQL 8.0.30 terpisah | 34 tes dan 337 assertion lulus; tidak menggunakan basis data operasional |
| Pemeriksaan ekspor sesudah perbaikan angka nol | Lulus; workbook dibuka kembali untuk memeriksa tipe sel |
| Pemeriksaan tipe TypeScript dan build Vite | Lulus |
| Laravel Pint dan `git diff --check` | Lulus |
| Persyaratan platform Composer | Lulus pada PHP lokal 8.4.21 |
| Audit dependensi PHP | Tidak ada advisory atau paket abandoned yang dilaporkan |
| Audit dependensi JavaScript produksi | Tidak ada kerentanan yang dilaporkan |
| Backup dan pemulihan SQLite | Snapshot dapat dibuka, integritas `ok`, isi data serta slip asli/revisi cocok dengan hash manifest |
| Penolakan basis data pengujian yang salah | Ditolak sebelum refresh; sembilan laporan pada basis data uji browser tetap utuh |
| Browser lokal | Formulir sampai langkah unggah, login petugas, antrean, kunci petugas lain, pratinjau tiga lembar, cek status, dan formulir revisi diperiksa |
| Tampilan | Ponsel 390×844 dan desktop 1440×900 diperiksa; tema terang/gelap pada pelacakan diuji; tidak ada error/warning konsol pada pemeriksaan pelacakan |
| Pemeriksa kesiapan pada demo lokal | Menolak lingkungan demo sebagaimana diharapkan: HTTP, debug, tanpa kunci Turnstile, dan akun/transaksi contoh |

MySQL utama pada `.env` awal tidak dapat dihubungi. Pengujian menggunakan MySQL sementara pada port 3308 dan SQLite di `storage/app/uat`; `.env` dan basis data utama tidak diubah. Migrasi baru hanya diterapkan pada basis data uji. Layanan sementara dihentikan setelah pemeriksaan. Tidak ada deploy atau commit yang dibuat.

Pembersihan direktori MySQL sementara ditolak pemeriksaan otomatis dengan alasan `blocked by policy`. Direktori uji dan konfigurasi klien tetap berada di `storage/app/uat`, dikecualikan dari Git; server MySQL uji sudah berhenti.

## Pekerjaan berikutnya sebelum digunakan kampus

1. Pengelola menetapkan server, domain, HTTPS, akun nyata, kunci Turnstile, dan backup luar server; jalankan migrasi serta pemeriksa kesiapan sesuai [panduan operasi](operations.md).
2. Keuangan mengesahkan master, kanal bank, cicilan, lintas periode, waktu layanan, jalur bantuan, retensi, dan penyerahan hasil ke SIAKAD.
3. Jalankan [uji penerimaan](acceptance-checklist.md) pada perangkat serta jaringan kampus, termasuk pemindaian QR, pencetakan, pemulihan server, dan beban awal semester.


## Koreksi bank tujuan, 7 Desember 2026

Arahan terbaru pengguna menggantikan asumsi BJB saja: transfer dari bank mana pun ke rekening penerima UNSAP di BJB atau BNI; teller hanya BJB/BNI. Kedua bank tujuan berlaku untuk semua jenis pembayaran. SIPABU hanya menerima laporan dan bukti, dengan pemeriksaan manual oleh petugas, tanpa integrasi bank.

- Delapan pilihan: teller, mobile/internet banking, ATM, transfer; masing-masing memiliki bank tujuan BJB atau BNI. Bank asal transfer bebas, tidak dibatasi pada kedua bank tujuan. Formulir tidak memilih bank secara otomatis.
- Pilihan bank/metode disimpan melalui payment_channel_id yang sudah ada, sehingga muncul pada antrean, revisi, riwayat, sertifikat dan ekspor. Tidak ada pemetaan bank khusus per jenis biaya.
- Validasi server membatasi bank tujuan BJB/BNI, metode yang didukung dan pilihan aktif. Data lama dipertahankan; migrasi mengoreksi label bawaan tanpa mengganti ID atau status aktif, lalu menambahkan BNI secara idempoten.
- Panduan dan ilustrasi dibuat netral, tanpa merek aplikasi bank atau rekening fiktif. Teks virtual account dan klaim standar ekspor/kemitraan bank dihapus. Poster, login, beranda, formulir, status, dashboard dan Excel diperbarui.
- Nomor rekening dan nama pemilik rekening belum diberikan. Aplikasi mengarahkan pengguna ke informasi rekening resmi kampus; tidak menebak atau mempublikasikan nomor dari situs lain.
- Referensi: [BAK STIKI](https://bak.ubhinus.ac.id/berita/Mekanisme-Konfirmasi-Bukti-Pembayaran-Biaya-Studi.html) memisahkan bank pengirim dan penerima, lalu unggahan bukti dan rincian biaya. [Podomoro University](https://www.podomorouniversity.ac.id/announcement/301) menggunakan unggah bukti lalu menunggu verifikasi keuangan. Praktik yang diterapkan: bank tujuan eksplisit, bukti jelas, nominal/rincian cocok, status menunggu sampai petugas memeriksa. Kebijakan bank UNSAP tetap mengikuti klarifikasi pengguna, bukan kebijakan kampus pembanding.

Validasi: 37 tes / 381 assertion lulus pada SQLite terisolasi, termasuk seluruh delapan kombinasi bank/metode, penolakan tujuan lain/nonaktif dan migrasi berulang yang mempertahankan laporan lama. TypeScript dan build Vite lulus. Pemeriksaan browser lokal beranda/panduan pada layar sempit menemukan label tab panjang; sudah diperpendek.

Database MySQL lokal kini tersedia (sebelumnya tidak tersedia). Cadangan sebelum perubahan: `storage/app/backups/before-bank-correction-20261207-131508.sql`. Kedua migrasi tertunda (audit/revisi dan koreksi bank) diterapkan; jumlah laporan tetap 9 dan kanal menjadi 8. Tidak menjalankan ulang DemoSeeder atau mengganti kredensial/data transaksi. Cadangan belum diuji restore pada sesi ini. Tidak ada deployment server produksi atau pengujian transaksi bank nyata.

## Audit pra-deploy Hostinger VPS, 18 Desember 2026

Audit ulang mencakup rute publik/internal/admin, laporan dan revisi, kunci verifikasi, slip privat, impor/ekspor, master data, migrasi, konfigurasi produksi, build, serta panduan operasi. Perubahan lokal yang sudah ada saat audit dimulai dipertahankan.

- Kode fakultas, prodi, dan jenis pembayaran kini dinormalkan sebelum validasi. Duplikat kode prodi dalam fakultas yang sama ditolak oleh validasi. Ini mencegah kesalahan server akibat perbedaan huruf besar/kecil saat pengelolaan Master Data.
- Semester terkait untuk jenis pembayaran kini dapat dibuat, diubah, atau dikosongkan oleh admin melalui Master Data. Pilihan ganjil, genap, dan pendek/antara hanya menghasilkan peringatan bila berbeda dari periode aktif; mahasiswa tetap dapat mengirim laporan. Ketentuan PMB, keterangan wajib, fakultas, nama, petunjuk, dan status aktif juga tersedia pada pengelolaan jenis pembayaran.
- `sipabu:check` kini mendeteksi migrasi yang belum diterapkan. Pemeriksaan ini diuji pada basis data terisolasi.
- Persetujuan dan penolakan laporan kini memerlukan kunci pemeriksaan aktif milik petugas yang memutuskan. Panggilan langsung tanpa kunci ditolak; alur petugas melalui antrean tetap lulus.
- `composer.lock` diperbarui dari Laravel 13.44.1 ke 13.48.0 serta pembaruan HTTP/Symfony terkait. Resolusi paket dikunci ke platform PHP 8.3 agar sesuai syarat proyek dan panduan VPS. Audit Composer sebelumnya menemukan 41 advisory pada 9 paket; sesudah pembaruan, audit paket produksi dan seluruh paket tidak menemukan advisory.
- Seluruh 54 tes backend (570 asersi) lulus pada SQLite memori setelah pembaruan, termasuk penyimpanan, perubahan, pengosongan, dan penolakan nilai semester yang tidak sah serta perlindungan petunjuk pembayaran yang telah diubah admin. TypeScript, build Vite, Pint, `git diff --check`, pemeriksaan platform Composer lokal, validasi Composer, dan audit npm produksi lulus.
- Browser pada basis data SQLite sintetis terpisah menampilkan beranda, tiga langkah formulir hingga unggah, login verifikator, antrean, pratinjau slip, dan pelacakan status. Tampilan ponsel 390 px diperiksa; log konsol pada kunjungan itu tidak menunjukkan error. Pengiriman berkas nyata melalui browser, print preview, dan bank nyata tidak diuji dalam sesi ini.
- MySQL lokal dari `.env` sedang tidak aktif; `migrate:status` pada basis data itu gagal koneksi. Seluruh migrasi berhasil pada SQLite uji, tetapi migrasi MySQL VPS tetap harus diverifikasi di server tujuan. Tidak ada perubahan pada basis data MySQL lokal maupun deploy ke VPS.

Panduan tahap demi tahap ada di [deploy-hostinger-vps.md](deploy-hostinger-vps.md). Sebelum menerima laporan nyata, pengelola VPS dan kampus masih perlu menetapkan domain, OS/panel, rekening resmi BJB/BNI, kunci Turnstile, backup luar VPS yang diuji pulih, SOP verifikasi, serta hasil uji penerimaan pada perangkat dan jaringan nyata.

## Audit narasi aplikasi, 18 Desember 2026

Teks pada portal mahasiswa, formulir, pelacakan, bukti penerimaan dan verifikasi, panel petugas/admin, poster QR, pratinjau Excel, dan pesan kesalahan ditinjau terhadap perilaku aplikasi. Pedoman istilah ada di [pedoman-narasi.md](pedoman-narasi.md).

- Narasi membedakan laporan yang baru diterima, bukti bank yang diunggah, dan laporan yang sudah disetujui. Label seperti “PDF resmi”, “QR keaslian”, “bukti sah”, dan kode status internal di pesan diganti dengan fungsi sebenarnya.
- Petunjuk rekening tujuan, PMB, semester, dan rincian pembayaran diselaraskan. Contoh UPP sekarang memilih jenis ganjil atau genap menurut periode aktif; petunjuk bawaan yang lama diperbarui oleh seeder hanya bila belum pernah diubah admin.
- Istilah peran diseragamkan menjadi Administrator dan Staf Verifikator. Jumlah fakultas/jenis pembayaran yang dapat berubah tidak lagi ditulis tetap dalam narasi pratinjau Excel.
- Render lokal pada basis data demo SQLite terpisah memperlihatkan beranda desktop dan ponsel 390 px, formulir mahasiswa, panel verifikator, dan dialog ketentuan jenis pembayaran admin. Tidak ada error konsol pada kunjungan tersebut. Perubahan akhir setelah kunjungan diperiksa melalui tes otomatis dan build, tetapi tidak diuji ulang di browser.

Teks ini mengikuti fungsi aplikasi dan bahasa Indonesia formal. Kampus tetap perlu meninjau nama layanan, istilah jabatan, dan petunjuk biaya sebelum publikasi resmi.

## Audit konfigurasi operasional, 18 Desember 2026

Pengaturan admin dipusatkan pada data yang berubah dalam operasional: periode, fakultas, prodi, jenis dan ketentuan pembayaran, rekening penerima, mahasiswa, serta akun petugas. Pilihan bank tujuan BJB/BNI, empat metode, dan jenjang akademik tetap dibatasi sesuai kebijakan aplikasi; kredensial server, database, HTTPS, dan Turnstile tetap berada pada konfigurasi VPS.

- Periode yang baru dibuat atau diaktifkan selalu tertutup. Pembukaan memerlukan fakultas dan prodi aktif, setidaknya satu jenis pembayaran aktif yang berlaku, rekening aktif dengan nomor serta pemilik lengkap, dan kunci Turnstile pada produksi. Jika data minimum kemudian tidak lengkap, halaman mahasiswa berhenti menawarkan pengiriman dan permintaan laporan ditolak.
- Kanal dengan rekening belum lengkap tidak ditawarkan kepada mahasiswa meskipun status kanal aktif. Pemeriksa kesiapan tidak lagi mewajibkan seluruh 24 jenis pembayaran bawaan tetap aktif; admin dapat mengkurasi daftar sesuai ketentuan kampus.
- Laporan baru menyimpan rincian rekening tujuan yang dipilih pada saat pengiriman. Perubahan rekening di Master Data tidak menimpa tujuan yang tercatat dalam laporan tersebut. Revisi menyimpan tujuan yang baru dan mempertahankan tujuan sebelumnya dalam riwayat. Laporan lama sebelum migrasi tidak diberi snapshot perkiraan.
- Panduan Hostinger dan operasi diperbarui. Seluruh 59 tes / 652 asersi, TypeScript, build Vite, Pint, dan `git diff --check` lulus. Pengujian berjalan pada SQLite terisolasi; perubahan ini belum diuji ulang melalui browser atau pada VPS.
- MySQL lokal dicadangkan ke `storage/app/backups/before-channel-snapshot-20261218-194005.sql` (47.729 byte, berisi definisi 19 tabel), lalu migrasi `2026_12_18_000001_snapshot_payment_destination_on_reports` diterapkan. Sebelum dan sesudah migrasi, jumlahnya tetap 15 laporan, 25 rincian, dan 8 kanal; seluruh migrasi lokal kini berstatus *Ran*. Cadangan belum diuji pemulihannya. Semua 15 laporan lama tetap tanpa snapshot rekening karena nilai historisnya tidak dapat dipastikan. Tidak ada deployment VPS dalam sesi ini; sebelum migrasi VPS, buat dan uji backup tersendiri.

## Audit situs Hostinger, 18 Desember 2026

Audit langsung pada `sigapunsap.site` menemukan rekening Teller BNI aktif yang berbeda dari rincian BNI yang disampaikan pengguna, serta hanya satu kanal siap pakai walau beranda menawarkan beberapa metode. Pemeriksaan rute publik, panel admin, layar sempit, proteksi URL contoh, dan batas uji produksi dicatat di [audit-produksi-2026-12-18.md](audit-produksi-2026-12-18.md). Koreksi kode mencakup kartu metode yang mengikuti kanal siap pakai, dukungan BRI/BSI, normalisasi nomor rekening, pemeriksaan kelengkapan kanal aktif, pengurangan rute berkas privat, dan header keamanan. Di server, cadangan baru dan uji pemulihan basis data selesai; delapan kanal BJB/BNI serta empat kanal BRI kini sesuai rincian pengguna dan aktif. Empat kanal BSI telah disiapkan namun tetap nonaktif sampai aturan khusus dan nama rekening dipastikan. Migrasi, pemeriksaan kesiapan server, HTTP, serta aset baru lulus; rincian batas uji ada pada laporan audit.
