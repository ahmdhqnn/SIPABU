# Pemasangan dan operasi SIPABU

## Sebelum pemasangan

Gunakan basis data operasional yang bersih dari demo. Untuk pemasangan yang sudah memiliki laporan, cadangkan basis data dan seluruh direktori `storage/app/private/slips` sebelum migrasi. Simpan `APP_KEY` di penyimpanan rahasia terpisah untuk pemulihan.

Paket aplikasi perlu menyertakan file baru yang tercatat di Git. Dependensi mengikuti lockfile. Jalankan `composer check-platform-reqs` pada PHP server.

Pengujian otomatis memakai SQLite memori secara bawaan. Untuk pengujian MySQL/PostgreSQL, gunakan basis data terpisah bernama `sipabu_test_*` atau `sipabu_codex_tests`. Bootstrap menolak nama lain sebelum menjalankan refresh agar pengujian tidak menghapus basis data operasional.

## Konfigurasi produksi

```dotenv
APP_NAME=SIPABU
APP_ENV=production
APP_DEBUG=false
APP_URL=https://alamat-resmi-kampus.example
APP_TIMEZONE=Asia/Jakarta
APP_LOCALE=id
APP_FALLBACK_LOCALE=id
SESSION_DRIVER=database
SESSION_SECURE_COOKIE=true
TURNSTILE_SITE_KEY=isi-dari-widget-produksi
TURNSTILE_SECRET_KEY=isi-dari-widget-produksi
```

Ganti domain contoh dengan domain yang ditetapkan kampus. Gunakan widget Turnstile yang mengizinkan domain tersebut. Kedua kunci harus berasal dari widget yang sama. Tanpa secret, penerimaan laporan di produksi ditolak. Jika layanan Turnstile gagal dihubungi, mahasiswa menerima pesan untuk mengulangi verifikasi. Integrasi mengikuti [panduan Cloudflare](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

Web server harus menunjuk hanya ke `public`, menggunakan HTTPS, dan tidak mengekspos `.env`, `storage`, atau basis data. Atur batas request di atas 2 MB agar berkas 2 MB beserta formulir dapat diproses; misalnya request 4 MB dan `upload_max_filesize=2M`. Beri izin tulis `storage` dan `bootstrap/cache` kepada proses aplikasi.

Jika memakai reverse proxy, tetapkan proxy tepercaya sesuai alamat infrastrukturnya. Uji URL HTTPS dan pengenalan IP klien sebelum membuka penerimaan.

## Urutan rilis

1. Ambil backup. Hentikan perubahan data selama perpindahan rilis jika fasilitas deploy belum menyediakan perpindahan atomik.
2. Pasang dependensi: `composer install --no-dev --optimize-autoloader` dan `npm ci`.
3. Bangun frontend: `npm run build`. Pastikan `public/hot` tidak ada di produksi.
4. Jalankan `php artisan migrate --force`. Migrasi baru menambah kunci pengiriman unik dan metadata revisi; tidak menghapus laporan lama.
5. Jalankan `php artisan db:seed --force` untuk menambahkan master yang belum ada. Seeder mempertahankan pengaturan admin. Untuk basis data baru, lanjutkan `php artisan sipabu:create-admin`. Jangan jalankan DemoSeeder.
6. Jalankan `php artisan optimize`. Mulai ulang worker aplikasi sesuai konfigurasi server.
7. Admin memeriksa fakultas, prodi, kanal bank beserta rekening resminya, dan aturan pembayaran; aktifkan periode yang benar, lalu buka penerimaan. Periode yang baru dibuat atau diaktifkan tetap tertutup. Pembukaan memerlukan setidaknya satu fakultas, prodi, jenis pembayaran, dan kanal dengan rekening lengkap yang aktif. Jika kemudian data minimum tidak terpenuhi, formulir mahasiswa otomatis tertutup sampai konfigurasi diperbaiki.
8. Jalankan `php artisan sipabu:check`, kemudian lakukan skenario penerimaan. Cetak ulang QR setelah domain resmi ditetapkan.

Rollback aplikasi tidak boleh menghapus kolom atau riwayat keuangan untuk mengejar versi kode lama. Pertahankan backup rilis dan tentukan pemulihan bersama pengelola server.

## Backup dan pemulihan

Cadangkan basis data, seluruh versi slip, dan rahasia aplikasi. Salin backup ke penyimpanan terpisah dengan akses terbatas. Kampus menetapkan kapasitas, retensi, petugas pemulihan, dan batas waktu pemulihan. Angka lima tahun dalam PRD masih rancangan kebijakan.

Untuk SQLite:

```sh
php artisan sipabu:backup
```

Perintah menghasilkan `storage/app/backups/sipabu-*.zip`: snapshot SQLite konsisten melalui `VACUUM INTO`, seluruh berkas pada `slips`, dan manifest SHA-256. Perintah tidak mengirim arsip ke luar server atau menghapus arsip lama. Siapkan ruang disk dan pemantauan kegagalan.

Untuk backup setiap pukul 01.00 Asia/Jakarta, set `SIPABU_BACKUP_ENABLED=true` dan jalankan Laravel scheduler setiap menit melalui cron atau Task Scheduler. Periksa `php artisan schedule:list` serta bukti arsip baru setiap hari. Jadwal ini belum diaktifkan di komputer pengguna.

Untuk MySQL, gunakan backup konsisten server, misalnya `mysqldump --single-transaction` untuk tabel InnoDB, beserta salinan seluruh versi slip. PostgreSQL memakai `pg_dump`. Simpan kredensial melalui fasilitas server; hindari kata sandi pada command line. `sipabu:backup` menolak driver selain SQLite.

Uji pemulihan di lingkungan terpisah:

1. Verifikasi seluruh hash pada manifest SQLite. Pulihkan `database.sqlite` dan isi `private/slips` ke lokasi uji. Untuk MySQL/PostgreSQL, pulihkan dump ke basis data uji baru.
2. Periksa integritas basis data, jumlah laporan, rincian, dan log. Buka slip lama serta hasil revisi.
3. Uji cek status dan pencetakan hasil verifikasi. Catat waktu pemulihan dan tanggal latihan.

Tes lokal membuktikan snapshot SQLite dan berkas dapat dipulihkan. Itu belum menggantikan latihan pemulihan di server kampus atau backup luar server.

## Alur kerja petugas

Cocokkan identitas, tanggal, referensi, nominal, dan rincian dengan slip serta mutasi bank. Konfirmasi pencocokan sebelum menyetujui. Kesamaan berkas, referensi, atau pos biaya memberi indikasi duplikasi; cicilan dapat memerlukan pemeriksaan tambahan.

Kunci aktif tidak dapat direbut petugas lain. Memilih laporan lain melepas kunci sebelumnya milik petugas yang sama. Gunakan tombol lepas kunci jika berhenti memeriksa. Setelah sepuluh menit, petugas lain dapat memeriksa laporan itu.
Keputusan setuju atau tolak hanya diterima saat petugas yang memutuskan masih memiliki kunci aktif; buka kembali laporan jika kuncinya kedaluwarsa.

Saat menolak, tulis perbaikan yang harus dilakukan mahasiswa. Mahasiswa dapat memperbaiki identitas, prodi, kanal, rincian, nominal, tanggal, referensi, dan slip pada kode yang sama. Maksimal tiga revisi; setelah itu kampus menangani melalui prosedur bantuan. Data dan slip sebelumnya tetap diarsipkan.

Hanya admin yang dapat membatalkan hasil terverifikasi dengan alasan audit. Jika hasil sudah dipakai untuk SIAKAD, petugas juga harus memperbaiki pencatatan SIAKAD sesuai prosedur kampus.

## Rekap dan batas aplikasi

Antrean memuat 25 laporan per halaman: revisi diprioritaskan, kemudian laporan tertua. Pratinjau Excel memakai 50 slip pertama dari filter. Unduhan memuat seluruh hasil filter sampai 2.000 slip; bagi rentang tanggal atau fakultas untuk hasil lebih besar. Ringkasan membedakan nominal dilaporkan dan terverifikasi.

Pencarian menggunakan kode lapor dan NIM/nomor PMB. Setelah cocok, browser mendapat akses selama 30 menit. QR hanya membawa kode lapor; pembaca tetap memasukkan identitas. Periksa status terbaru karena admin dapat membatalkan verifikasi setelah bukti dicetak.

Pelaporan dibatasi lima permintaan per identitas pada IP yang sama dalam sepuluh menit, dengan batas gabungan 120 per IP dalam sepuluh menit. Batas lima untuk seluruh IP pada PRD diperbaiki karena Wi-Fi kampus dapat dipakai banyak mahasiswa. Pencarian dibatasi 60 per IP per menit dan sepuluh untuk kode yang sama. Ukur kebutuhan saat pilot dan sesuaikan berdasarkan hasil nyata dengan mempertahankan proteksi penyalahgunaan.

Batasi akses log dan backup; pantau ruang penyimpanan serta kesalahan HTTP. Akun nonaktif kehilangan akses. Reset kata sandi oleh admin mencabut sesi database serta token ingat-login. Pada driver sesi lain, pastikan fasilitas pencabutan sesi server disiapkan sebelum digunakan.


## Bank tujuan dan pemeriksaan pembayaran

Admin dapat mengatur jenis pembayaran di **Master Data → Jenis Pembayaran → Atur Ketentuan**: semester terkait, dukungan nomor pendaftaran PMB, kewajiban keterangan, dan fakultas yang boleh memakai jenis tersebut. Pilihan **Semua semester** menghapus penanda semester. Jika semester jenis pembayaran berbeda dari periode aktif, formulir mahasiswa menampilkan peringatan tetapi tetap dapat dikirim. Nama dan petunjuk keterangan dapat diubah melalui **Ubah Jenis Pembayaran** pada baris yang sama; status aktif melalui sakelar. Nominal pembayaran dicatat per laporan sesuai bukti, bukan tarif tetap di master data.

Transfer boleh berasal dari bank mana pun. Aplikasi mendukung bank tujuan BJB, BNI, BRI, dan BSI; hanya kanal aktif dengan nomor dan nama pemilik rekening lengkap yang ditawarkan kepada pelapor. Bila ada kanal aktif yang belum lengkap, penerimaan laporan berhenti sampai rekening dilengkapi atau kanal tersebut dinonaktifkan. Panel admin menolak aktivasi kanal yang belum lengkap. Kanal baru BRI dan BSI dibuat nonaktif tanpa rekening. Kelayakan khusus BSI perlu ditetapkan kampus sebelum kanalnya diaktifkan. Pilihan pada laporan menyatakan metode dan bank tujuan, bukan bank asal pengirim. SIPABU tidak menerima uang atau membaca mutasi bank secara otomatis.

Petugas mencocokkan bank, nomor rekening dan nama penerima dengan daftar rekening resmi kampus; kemudian tanggal, referensi dan nominal dengan bukti serta mutasi rekening tujuan yang sesuai. Nominal rincian biaya harus mengikuti dana pembayaran, tidak termasuk biaya layanan transfer yang tidak masuk ke rekening kampus. Tetapkan penyelesaian selisih biaya dalam SOP sebelum digunakan.

Laporan baru menyimpan nama kanal, bank tujuan, nomor, dan pemilik rekening sebagaimana dikonfigurasi saat laporan dikirim. Revisi menyimpan tujuan baru serta menaruh tujuan sebelumnya dalam riwayat revisi. Perubahan Master Data setelah itu tidak mengubah rincian tujuan pada laporan baru tersebut. Laporan yang dibuat sebelum migrasi snapshot tidak memiliki rincian rekening historis yang dapat dipastikan; petugas harus mencocokkannya dengan bukti transaksi dan mutasi bank.

Migrasi `2026_12_18_000002_add_bri_bsi_payment_channels` menambahkan delapan kanal BRI/BSI nonaktif tanpa mengubah kanal dan laporan lama. Jalankan hanya setelah backup basis data dan slip pada server berhasil diuji pulih. Nomor rekening/nama penerima harus diperiksa terhadap dokumen resmi kampus sebelum ditampilkan. Jangan mengisi rekening resmi di kode atau seeder.
