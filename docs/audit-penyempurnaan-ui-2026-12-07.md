# Audit dan tugas penyempurnaan SIPABU

Tanggal: 7 Desember 2026. Lingkup: portal mahasiswa, autentikasi, area petugas, komponen bersama, dan pengelolaan data.

## Tugas yang diselesaikan

- [x] Pisahkan identitas Portal Mahasiswa dan Administrasi Keuangan; hapus tautan masuk/panel petugas dari seluruh navigasi publik, termasuk saat administrator sedang masuk.
- [x] Pusatkan navigasi desktop dengan kolom sisi seimbang; hapus pemisah vertikal antara logo dan navigasi; sediakan navigasi seluler melalui Sheet.
- [x] Selaraskan lebar konten, header, footer, judul halaman, dialog, tab, tabel, dan tombol melalui komponen bersama.
- [x] Ganti tombol/field HTML khusus di fitur dengan komponen shadcn yang sudah tersedia. Elemen HTML dasar tetap menjadi implementasi internal primitive shadcn.
- [x] Hubungkan label, petunjuk, pesan kesalahan, status required/invalid, dan field menggunakan konteks FormField bersama.
- [x] Nonaktifkan program studi sampai fakultas dipilih; nonaktifkan form login, pengiriman bukti, revisi, dan formulir pengelolaan yang diperbarui saat permintaan berjalan.
- [x] Perbaiki proporsi panduan bukti: ilustrasi dan daftar pemeriksaan sejajar, tips di baris bawah yang seimbang, tinggi gambar dibatasi, dialog dapat digulir pada layar pendek.
- [x] Ganti dekorasi beranda yang menyebabkan overflow dengan langkah pelaporan yang bermanfaat.
- [x] Selaraskan istilah status, panduan, pemeriksaan, pembatalan persetujuan, riwayat aktivitas, dan pengunduhan; hapus jargon seperti RBAC, Inspector, dan kode status dari tindakan pengguna.
- [x] Tampilkan antrean awal sebagai tabel; jangan memilih atau mengunci laporan pertama secara otomatis. Pemilihan laporan membuka rincian pemeriksaan.
- [x] Susun kelompok Manajemen pada navigasi administrator dengan Data Mahasiswa, Manajemen Data, Akun Petugas, Riwayat Aktivitas, dan Poster QR.
- [x] Tambahkan direktori mahasiswa dengan pencarian, pagination, tambah/ubah identitas, program studi, kontak, status aktif, dan validasi NIM unik.
- [x] Tambahkan perubahan nama fakultas, kode fakultas, program studi, jenjang, nama periode, nama jenis pembayaran, dan petunjuk pengisian menggunakan dialog edit bersama.
- [x] Tambahkan nomor rekening serta nama penerima pada metode pembayaran. Pasangan data divalidasi; nol awal nomor rekening dipertahankan. Rekening terisi ditampilkan pada formulir bukti pembayaran mahasiswa.
- [x] Terapkan migrasi tambahan pada database lokal tanpa menghapus transaksi atau data sebelumnya.

## Keputusan pengelolaan data

Pengelolaan mahasiswa dan data acuan tetap khusus administrator. Verifikator menggunakan akses pemeriksaan yang sudah ada; menu tersembunyi juga dilindungi otorisasi server.

Direktori mahasiswa merupakan data acuan terpisah. Data ini tidak diambil otomatis dari laporan publik yang belum diverifikasi dan perubahan direktori tidak menimpa identitas transaksi terdahulu. Tidak ada perubahan otomatis pada laporan lama.

Rekening dikelola per metode pembayaran yang sudah tersedia di BJB/BNI. Nomor rekening nyata tidak diisi tanpa sumber resmi. Tidak ada penambahan bank di luar kebijakan pembayaran aplikasi yang sudah ada.

## Verifikasi

- Pemeriksaan TypeScript: lulus.
- Pengujian Laravel: 42 lulus, 436 assertions, termasuk lima pengujian baru untuk manajemen dan antrean tanpa penguncian otomatis.
- Build Vite: lulus setelah perubahan frontend.
- Browser lokal: portal publik, panduan teller/transfer, login petugas, antrean tabel, manajemen periode/rekening, dialog edit rekening, direktori mahasiswa dan dialog tambah, serta formulir identitas mahasiswa.
- Pemeriksaan layar 390 px: beranda, formulir identitas, dan direktori mahasiswa tidak memiliki overflow horizontal pada halaman; tabel memiliki area gulir tersendiri bila diperlukan.
- Pemeriksaan tema terang/gelap pada portal dan panduan. Label form baru terlihat pada accessibility tree; tidak ditemukan ID ganda pada formulir identitas yang diperiksa.
- Perubahan rekening dan data mahasiswa diuji melalui database pengujian terisolasi, bukan dengan menulis data fiktif ke direktori lokal pengguna.

## Tugas operasional lanjutan

- [ ] Administrator mengisi nomor rekening/nama penerima resmi untuk setiap metode pembayaran dan memeriksa kesesuaiannya dengan informasi universitas.
- [ ] Administrator mengisi direktori mahasiswa dari sumber akademik yang sah.
- [ ] UAT dengan mahasiswa dan petugas pada perangkat yang benar-benar digunakan, termasuk unggah kamera, keyboard, koneksi lambat, cetak, dan unduh.
- [ ] Pemeriksaan visual seluruh kombinasi data panjang, status, kesalahan jaringan, dialog, serta seluruh ukuran layar belum menjadi pengujian otomatis. Pemeriksaan browser pada audit ini merupakan sampel terarah, bukan jaminan seluruh kemungkinan tampilan.
- [ ] Deployment dan verifikasi lingkungan produksi belum dilakukan.

## Batas audit

Repositori sudah memiliki banyak perubahan sebelum pekerjaan ini. Perubahan tersebut dipertahankan; laporan ini hanya menjelaskan penyempurnaan pada sesi ini. Tidak ada commit, push, atau deployment. Pengujian lokal tidak menjadi klaim bahwa UX sudah sempurna atau seluruh kebutuhan operasional telah disetujui.

## Penyempurnaan lanjutan: mobile, impor Excel, dan pagination

### Formulir dan panduan mahasiswa

- [x] Judul, label layanan, deskripsi, dan tombol panduan formulir dipusatkan pada mobile.
- [x] Tombol lanjut identitas memenuhi lebar konten mobile; tombol langkah berikutnya dan pengiriman dapat membungkus teks.
- [x] Tombol tambah rincian dipersingkat; ringkasan nominal disusun vertikal pada layar kecil. NIM panjang tidak memaksa ringkasan melebar.
- [x] Tabs Teller/Transfer dipusatkan. Dialog pembesaran menempatkan Kembali ke Panduan di bawah gambar, selebar konten.
- [x] Tanggal pembayaran, tanggal revisi, dan filter tanggal antrean memakai DatePicker bersama (Calendar + Popover, pola shadcn/Radix). Kalender berbahasa Indonesia, mendukung batas tanggal, dan terhubung dengan label field.
- [x] Tombol panduan pada navigasi menggunakan Button bersama dengan efek navigasi yang dipertahankan.

### Administrasi dan impor Excel

- [x] Impor tersedia di Data Mahasiswa dan Manajemen Data, khusus administrator; verifikator tetap tidak mendapat akses pengubahan master.
- [x] Mendukung mahasiswa, fakultas, prodi, jenis pembayaran beserta pembatasan fakultas/semester, dan rekening pembayaran.
- [x] Templat .xlsx memuat lembar Data, Panduan, dan Referensi kode fakultas/prodi aktual.
- [x] Maksimal 2 MB dan 1.000 baris; rumus dan angka numerik pada kolom identitas/rekening ditolak untuk menjaga keutuhan nol awal. Ukuran hasil ekstraksi arsip dibatasi.
- [x] Data baru tidak menimpa kode/NIM yang terdaftar. Khusus rekening, pasangan bank dan metode yang sama diperbarui; penjelasan ditampilkan sebelum impor. Bank tetap BJB/BNI sesuai kebijakan aplikasi.
- [x] Seluruh impor dijalankan dalam transaksi. Satu baris gagal membatalkan seluruh berkas, termasuk pembaruan rekening sebelumnya dalam berkas yang sama.
- [x] Kesalahan menyebutkan nomor baris; tombol dan field dinonaktifkan selama impor berjalan.

### Tabel dan tabs

- [x] Akun petugas dan riwayat aktivitas menggunakan pagination server 20 baris. Riwayat tidak lagi terpotong pada 200 aktivitas terakhir.
- [x] Mahasiswa tetap 20 baris dan antrean tetap 25 baris per halaman.
- [x] Periode, jenis pembayaran, rekening, dan pratinjau Excel memakai pagination bersama 10 baris.
- [x] Dashboard tetap merupakan ringkasan terbatas 6 laporan dengan akses ke antrean. Tabel pada dokumen bukti verifikasi tetap utuh untuk kebutuhan cetak, bukan daftar administrasi.
- [x] Rincian/Tabel menggunakan Tabs bersama. Status antrean memakai kolom seimbang, pencarian/filter/tampilan berada pada baris tersendiri.
- [x] Wadah tabel memiliki gulir horizontal internal; grid rincian dapat menyusut tanpa mendorong layar.
- [x] Narasi relasi database pada jenis pembayaran diganti instruksi penggunaan yang mudah dipahami.

### Pemeriksaan akhir

- Pengujian Laravel: **49 lulus, 519 assertions**. Meliputi akses impor, lima jenis data, nol awal, data duplikat, relasi fakultas/prodi, rollback rekening, berkas tidak valid/kosong/terlalu banyak baris, formula, identitas numerik, dan pagination server.
- TypeScript dan build produksi: lulus setelah perubahan frontend.
- Browser Edge: formulir identitas ke rincian ke bukti menggunakan data uji tanpa mengirim laporan; kalender dan tanggal mendatang yang dinonaktifkan; dialog panduan/zoom; manajemen data dan dialog impor; pagination jenis pembayaran dari halaman pertama ke kedua; perpindahan tampilan Rincian/Tabel.
- Lebar 390 px: batas halaman diperiksa pada beranda, cek status, formulir, dashboard, antrean, mahasiswa, manajemen, akun petugas, dan riwayat aktivitas. Tidak ditemukan overflow horizontal halaman dalam sampel tersebut; tabel lebar bergulir di dalam wadah.
- Pemeriksaan desktop 1280 px digunakan untuk merapikan komposisi toolbar antrean.
- Pengujian impor menulis ke database pengujian terisolasi. Tidak ada impor data nyata, perubahan rekening nyata, pengiriman laporan, atau persetujuan pembayaran melalui browser pada audit lanjutan ini.
- `.gitignore` dan pengecualian berkas agen tetap dipertahankan. Panduan agen dibaca tanpa membuka aturan ignore.
- Batas: pemeriksaan ini tidak menggantikan UAT perangkat nyata, pengujian seluruh kombinasi data/tema/jaringan, atau verifikasi produksi. Tidak ada commit, push, atau deployment.
