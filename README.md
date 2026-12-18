# SIGAP UNSAP

SIGAP menerima laporan bukti pembayaran mahasiswa dan calon mahasiswa. Mahasiswa mengisi formulir dan mengunggah slip; sistem menerbitkan Kode Lapor otomatis setelah laporan berhasil dikirim. Petugas memeriksa bukti dan mutasi bank melalui dashboard.

Aplikasi menggunakan Laravel, Inertia, React, TypeScript, Tailwind, dan komponen shadcn/ui. Daftar awal memuat 24 jenis pembayaran sesuai kebutuhan Upi. Tarif diisi mahasiswa sesuai slip.

## Alur yang tersedia

- Formulir ponsel dengan NIM atau nomor PMB, fakultas/prodi, rincian gabungan, serta JPG/PNG/PDF.
- Pencocokan jumlah rincian dengan nominal slip, kompresi gambar, dan Turnstile.
- Kode lapor, kartu penerimaan yang dapat dicetak, pencarian status, dan maksimal tiga revisi.
- Antrean per 25 laporan, kunci sepuluh menit, penampil slip, indikasi duplikasi, keputusan, dan riwayat audit.
- Master data, akun petugas, pembatalan verifikasi oleh admin dengan alasan, poster QR, dan Excel tiga lembar.

Hasil terverifikasi mencatat bukti yang diperiksa. Pembaruan tagihan dan pembukaan KRS belum terhubung ke SIAKAD. Notifikasi WhatsApp/email dan pencocokan bank otomatis belum tersedia.

## Menjalankan proyek

Gunakan PHP 8.3 atau lebih baru yang memenuhi `composer check-platform-reqs`, Composer, Node yang sesuai Vite, dan basis data. Untuk pemasangan baru, salin `.env.example` ke `.env`, isi pengaturan basis data dan alamat aplikasi, lalu jalankan perintah berikut. Untuk pemasangan yang sudah ada, pertahankan `.env` dan `APP_KEY`; ikuti panduan operasi untuk memperbarui aplikasi.

```sh
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan sipabu:create-admin
npm ci
npm run build
php artisan serve
```

Seeder utama hanya menambahkan master data yang belum ada. Seeder tidak membuat akun, transaksi, atau membuka penerimaan. Masuk dengan admin yang baru dibuat; periksa master, aktifkan periode yang benar, lalu buka penerimaan melalui Master Data.

Untuk contoh lokal, gunakan basis data terpisah:

```sh
php artisan db:seed --class=DemoSeeder
```

DemoSeeder hanya berjalan pada `local` atau `testing`. Akun contoh `admin@unsap.ac.id`, `rina@unsap.ac.id`, dan `budi@unsap.ac.id` memakai kata sandi `password`. Jangan memasang demo pada basis data operasional. Seeder demo dapat mengembalikan pengaturan master dan kata sandi akun contoh.

## Pemeriksaan

```sh
php artisan test
npm run typecheck
npm run build
php vendor/bin/pint --test
composer audit
npm audit --omit=dev
php artisan sipabu:check
```

`sipabu:check` sengaja gagal pada konfigurasi pengembangan yang belum memenuhi syarat produksi. Perintah memeriksa konfigurasi, akun demo, master, periode, dan penyimpanan. Hasilnya belum membuktikan SOP, backup luar server, koneksi bank, atau kesiapan SIAKAD.

## Dokumen pengerjaan

- [Kajian kebutuhan dan progres](docs/development-progress.md)
- [Pemasangan dan operasi](docs/operations.md)
- [Panduan Hostinger VPS](docs/deploy-hostinger-vps.md)
- [Panduan Hostinger Business dengan Git](docs/deploy-hostinger-business.md)
- [Skenario penerimaan kampus](docs/acceptance-checklist.md)

Slip berada di `storage/app/private/slips` dan hanya dibuka melalui rute petugas aktif. Direktori ini, basis data, `.env`, dan backup tidak boleh masuk Git atau direktori web publik.
