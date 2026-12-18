# Menayangkan SIPABU di Hostinger VPS

Panduan ini untuk VPS baru dengan Ubuntu 24.04, Nginx, PHP-FPM 8.3, dan MySQL. Ganti `sipabu.example.ac.id`, alamat IP, nama pengguna, dan kata sandi dengan milik Anda. Periksa OS dan panel di hPanel → VPS → Manage → Overview / OS & Panel sebelum menjalankan perintah. Jika VPS sudah memuat situs atau data lain, jangan mengganti OS atau memasang ulang templat: tindakan itu menghapus isi VPS.

## 1. Siapkan domain dan server

1. Di hPanel, catat IP VPS dan buka Web Console atau SSH. Buat pengguna SSH non-root dengan akses `sudo` dan kunci SSH. Pasang pembaruan keamanan OS. Buka port SSH, 80, dan 443 pada firewall VPS; jangan buka 3306 ke internet.
2. Di DNS domain, arahkan record `A` untuk domain yang dipakai aplikasi ke IP VPS. Tambahkan `www` hanya bila memang akan digunakan. Tunggu hingga `dig +short sipabu.example.ac.id` menunjukkan IP VPS. [Panduan DNS Hostinger](https://www.hostinger.com/support/1583227-how-to-point-a-domain-to-your-vps-at-hostinger/).
3. Pastikan server memenuhi PHP `^8.3`, seluruh ekstensi dari `composer check-platform-reqs`, Composer 2, Git, MySQL, dan Node.js 22.12+ untuk Vite. Pada Ubuntu 24.04 standar, titik awal pemasangan:

```sh
sudo apt update
sudo apt upgrade
sudo apt install nginx mysql-server git composer unzip php8.3-fpm php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip php8.3-gd
php -v
composer --version
node -v
```

Pasang Node.js 22.12+ dari sumber resmi Node.js bila `node` belum ada atau terlalu lama. Gunakan pengguna biasa untuk menjalankan Composer, npm, dan Artisan. Instalasi templat Laravel Hostinger memakai CloudPanel; jika itu yang sudah terpasang, gunakan bagian CloudPanel di bawah dan jangan memasang Nginx/PHP kedua kalinya. [Panduan templat Hostinger](https://www.hostinger.com/support/9070980-how-to-use-the-laravel-vps-template-at-hostinger/).

## 2. Buat basis data MySQL

Simpan kata sandi panjang di pengelola rahasia. Jalankan SQL berikut dengan `sudo mysql`, lalu uji login dari shell. `sipabu_app` hanya perlu hak atas basis data SIPABU.

```sql
CREATE DATABASE sipabu CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sipabu_app'@'127.0.0.1' IDENTIFIED BY 'GANTI_DENGAN_KATA_SANDI_UNIK';
GRANT ALL PRIVILEGES ON sipabu.* TO 'sipabu_app'@'127.0.0.1';
```

```sh
mysql -h 127.0.0.1 -u sipabu_app -p sipabu
```

## 3. Pasang aplikasi

Publikasikan seluruh perubahan lokal yang telah ditinjau ke repositori privat atau paket rilis terlebih dahulu. `git clone` hanya mengambil berkas yang sudah ada di repositori; `public/build` diabaikan Git sehingga harus dibangun pada server atau disertakan dalam paket rilis. Jangan ikutkan `.env`, basis data lokal, `vendor`, `node_modules`, slip, atau backup dari komputer pengembangan.

Contoh lokasi pada Ubuntu tanpa panel adalah `/var/www/sipabu`. Buat pengguna deploy dan folder miliknya, lalu masuk ulang sebagai `deploy` sebelum menjalankan Git, Composer, npm, dan Artisan:

```sh
sudo adduser deploy
sudo usermod -aG www-data deploy
sudo install -d -o deploy -g www-data -m 2750 /var/www/sipabu
```

Jalankan sebagai pengguna `deploy`:

```sh
git clone <URL_REPOSITORI_PRIVAT> /var/www/sipabu
cd /var/www/sipabu
composer install --no-dev --prefer-dist --no-interaction --optimize-autoloader
composer check-platform-reqs
npm ci
npm run typecheck
npm run build
test -f public/build/manifest.json
test ! -f public/hot
cp .env.example .env
```

Setelah `.env` diisi, atur kepemilikan dan izin. Jalankan perintah `sudo` berikut dari folder proyek:

```sh
sudo chown deploy:www-data .env
sudo chmod 640 .env
sudo chown -R deploy:www-data storage bootstrap/cache
sudo chmod -R ug+rwX storage bootstrap/cache
sudo find storage bootstrap/cache -type d -exec chmod g+s {} \;
```

Isi `.env` menggunakan editor di server. Nilai inti:

```dotenv
APP_NAME=SIGAP
APP_ENV=production
APP_DEBUG=false
APP_URL=https://sipabu.example.ac.id
APP_TIMEZONE=Asia/Jakarta
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=sipabu
DB_USERNAME=sipabu_app
DB_PASSWORD="ISI_KATA_SANDI_BASIS_DATA"
SESSION_DRIVER=database
SESSION_SECURE_COOKIE=true
CACHE_STORE=database
QUEUE_CONNECTION=database
LOG_CHANNEL=daily
LOG_LEVEL=warning
TURNSTILE_SITE_KEY=ISI_SITE_KEY_PRODUKSI
TURNSTILE_SECRET_KEY=ISI_SECRET_KEY_PRODUKSI
SIPABU_BACKUP_ENABLED=false
```

Buat widget Cloudflare Turnstile untuk domain resmi dan gunakan pasangan site key/secret key dari widget yang sama. Token pengembangan tidak diterima di produksi. `APP_KEY` dibuat **sekali** untuk pemasangan baru; simpan salinannya secara aman dan jangan regenerasi ketika memperbarui aplikasi. Kunci lama diperlukan untuk sesi dan data terenkripsi. Atur `.env` agar dapat dibaca pengguna PHP-FPM tetapi tidak dapat dibaca publik.

```sh
php artisan key:generate
php artisan migrate --force
php artisan db:seed --force
php artisan sipabu:create-admin
php artisan optimize
php artisan migrate:status
```

Seeder utama menambah master data yang belum ada; jangan jalankan `DemoSeeder` pada basis data operasional. Setelah login admin, periksa fakultas, prodi, jenis pembayaran yang akan dipakai, kombinasi bank/metode, **nomor dan nama rekening resmi** serta aturan pembayarannya. Daftar awal berisi 24 jenis pembayaran; pemeriksaan kesiapan cukup mensyaratkan jenis aktif yang memang digunakan. Aktifkan periode yang tepat, lalu buka penerimaan setelah semua data disahkan. Nomor rekening resmi belum tersedia dalam proyek ini; isi dari sumber kampus, jangan menebak.

### Tahap awal: situs online untuk konfigurasi admin

Pada pemasangan baru, semua periode bawaan tidak aktif dan penerimaan laporan tertutup. Periode baru maupun periode yang baru diaktifkan juga tetap tertutup sampai admin membukanya. Situs, login admin, dan Master Data dapat digunakan setelah server, basis data, aset, dan HTTPS berfungsi. Isi rekening resmi; periksa jenis biaya, semester terkait, ketentuan PMB, kewajiban keterangan, dan cakupan fakultas di **Master Data → Jenis Pembayaran → Atur Ketentuan**; lalu buat akun petugas dari aplikasi. Kanal tanpa nomor atau nama pemilik rekening tidak tersedia bagi mahasiswa. Halaman mahasiswa menampilkan bahwa pelaporan sedang ditutup. Siapkan Turnstile produksi sebelum membuka penerimaan. Jangan membagikan QR/formulir sebagai layanan aktif pada tahap ini.

`sipabu:check` memeriksa **siap menerima laporan**, sehingga pemeriksaan periode akan bertanda gagal selama penerimaan sengaja ditutup. Untuk memastikan situs sudah online pada tahap konfigurasi, periksa `/up`, `/login`, dan akses admin secara langsung. Setelah konfigurasi selesai, aktifkan satu periode, buka penerimaan, lalu tuntaskan seluruh pemeriksaan pada bagian 5.

## 4. Arahkan Nginx hanya ke `public`

Contoh server block `/etc/nginx/sites-available/sipabu` pada instalasi tanpa panel:

```nginx
server {
    listen 80;
    server_name sipabu.example.ac.id;
    root /var/www/sipabu/public;
    index index.php;
    client_max_body_size 4m;

    location / { try_files $uri $uri/ /index.php?$query_string; }
    location ~ \.php$ {
        try_files $uri =404;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
    }
    location ~ /\.(?!well-known).* { deny all; }
}
```

Aktifkan site, periksa konfigurasi, lalu reload Nginx:

```sh
sudo ln -s /etc/nginx/sites-available/sipabu /etc/nginx/sites-enabled/sipabu
sudo nginx -t
sudo systemctl reload nginx
```

Sesuaikan socket jika `php-fpm` memakai versi lain. PHP harus mengizinkan unggahan 2 MB (`upload_max_filesize=2M` atau lebih besar; `post_max_size=4M` atau lebih besar). Pengguna PHP-FPM perlu akses tulis ke `storage` dan `bootstrap/cache`; direktori privat `storage/app/private/slips` harus tetap di luar `public`. Aplikasi tidak memerlukan `storage:link` untuk slip. Pastikan `https://sipabu.example.ac.id/.env` dan `/storage/app/private/slips/...` tidak dapat diakses.

Setelah DNS menunjuk ke VPS, terbitkan sertifikat Let's Encrypt melalui Certbot Nginx dan uji perpanjangan otomatis. [Panduan SSL Hostinger](https://www.hostinger.com/support/6865487-how-to-install-ssl-on-vps-using-certbot-at-hostinger/). Sesudah HTTPS aktif, jalankan `php artisan optimize` dan `php artisan sipabu:check` lagi.

### Jika sudah memakai CloudPanel

Di CloudPanel, tambahkan **PHP Site** dengan domain resmi, versi PHP yang memenuhi syarat, dan document root ke folder `public` aplikasi. Buat database MySQL serta pengguna database dari panel. Masuk SSH sebagai **site user** untuk Composer/Artisan supaya kepemilikan berkas benar. Gunakan fasilitas SSL/TLS CloudPanel untuk domain itu. Templat Laravel Hostinger sudah menyediakan site awal dan CloudPanel; jangan menyalin aplikasi ke `public` saja atau menjalankan langkah pemasangan Nginx manual di atas. [Struktur templat dan pengguna site](https://www.hostinger.com/support/9070980-how-to-use-the-laravel-vps-template-at-hostinger/).

## 5. Pemeriksaan sebelum menerima laporan nyata

```sh
cd /var/www/sipabu
php artisan sipabu:check
php artisan migrate:status
curl -I https://sipabu.example.ac.id/up
curl -I https://sipabu.example.ac.id/lapor
```

`sipabu:check` harus lulus setelah periode dibuka, admin dibuat, aset dibangun, dan konfigurasi produksi lengkap. Lakukan uji dengan data sintetis melalui browser ponsel: lapor → kode lapor → cek status → login petugas → buka slip → cocokkan mutasi uji → tolak → revisi → setujui → cetak bukti → ekspor. Uji peran verifikator/admin serta pemindaian QR dari jaringan luar. Hapus data sintetis melalui prosedur audit yang disepakati sebelum layanan nyata dibuka.

## 6. Backup dan pembaruan

Sebelum tiap migrasi atau rilis, cadangkan MySQL secara konsisten (`mysqldump --single-transaction`), seluruh `storage/app/private/slips`, dan `APP_KEY`/konfigurasi rahasia. Simpan salinan terenkripsi di luar VPS dan **uji pemulihannya** pada server atau database terpisah. Snapshot VPS saja tidak menggantikan salinan luar server. Perintah `sipabu:backup` hanya untuk SQLite, sehingga `SIPABU_BACKUP_ENABLED=false` pada MySQL. Tetapkan pemantauan ruang disk, log, sertifikat, dan kegagalan backup.

Pembaruan: cadangkan → hentikan penerimaan sementara bila perlu → tarik rilis yang sudah ditinjau → `composer install --no-dev --prefer-dist --no-interaction --optimize-autoloader` → `npm ci && npm run build` → `php artisan migrate --force` → `php artisan db:seed --force` → `php artisan optimize` → reload PHP-FPM → `php artisan sipabu:check` → uji alur. Pertahankan `.env`, `APP_KEY`, database, dan seluruh slip. Jangan menjalankan `migrate:fresh`, `db:wipe`, `key:generate`, atau `DemoSeeder` saat pembaruan. Jika migrasi gagal, periksa penyebab dan pulihkan dari backup teruji; jangan otomatis menjalankan `migrate:rollback` pada data keuangan.

Daftar uji operasional lengkap ada di [acceptance-checklist.md](acceptance-checklist.md) dan batas fitur di [operations.md](operations.md).
