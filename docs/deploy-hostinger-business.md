# Menayangkan SIGAP pada Hostinger Business dengan Git

Panduan ini untuk situs **PHP/HTML baru** pada paket Business Web Hosting. SIPABU tetap merupakan aplikasi Laravel; React dibangun menjadi aset statis melalui Vite. Gunakan situs dan database tersendiri. [Hostinger mendukung Laravel di web hosting](https://www.hostinger.com/support/6152127-how-to-deploy-laravel-at-hostinger/) dan [domain sementara](https://www.hostinger.com/support/1583214-how-to-add-a-website-in-hostinger/).

## 1. Siapkan rilis di repository

Repository GitHub menyimpan kode PHP dan aset `public/build` hasil build lokal. Aset disertakan karena Hostinger menyatakan perintah npm untuk web hosting tidak dijalankan melalui SSH; integrasi Git untuk situs PHP hanya menangani pengiriman berkas. [Batas npm di web hosting](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/), [integrasi Git](https://www.hostinger.com/support/1583302-how-to-deploy-a-git-repository-in-hostinger/).

Sebelum setiap rilis, jalankan di komputer pengembangan:

```sh
npm ci
npm run typecheck
npm run build
php artisan test
```

Tinjau perubahan, lalu stage kode yang memang akan dirilis bersama `public/build`. Periksa daftar berkas sebelum commit dan `git push origin main`; jangan gunakan `git add -A` tanpa meninjau berkas baru.

Jangan unggah `.env`, database, slip, cadangan, `vendor`, atau `node_modules` ke Git. Berkas `.htaccess` di akar repository mengarahkan URL ke folder Laravel `public` ketika repository ditempatkan pada `public_html`.

## 2. Buat situs dan sambungkan Git

Di Hostinger: **Websites → Create site → PHP/HTML website → Start empty → Continue with temporary domain**. Periksa versi PHP situs setidaknya 8.3. Buat database baru khusus SIGAP dan catat nama database, nama pengguna, serta kata sandi dari hPanel. Untuk PHP pada paket web hosting, host database lokal adalah `localhost`. [Detail database Hostinger](https://www.hostinger.com/support/1583552-how-to-find-your-mysql-database-details-in-hostinger/).

Di dashboard **situs baru** buka **Advanced → Git**. Hubungkan repository `ahmdhqnn/SIPABU`, branch `main`, source directory `./`, dan root directory `public_html`. Integrasi ini menyalin berkas repository; pemasangan dependensi PHP, konfigurasi `.env`, dan migrasi tetap dilakukan melalui SSH. Matikan atau jeda *automatic deployment* jika tersedia sampai langkah pemasangan selesai. Jangan hubungkan repository ke situs lain yang sudah berjalan.

## 3. Pasang Laravel melalui SSH

Aktifkan SSH pada situs baru di hPanel. Gunakan perintah SSH dan lokasi proyek yang ditampilkan Hostinger; jangan menebak nama akun atau path. Setelah masuk, jalankan dari folder yang berisi `artisan`:

```sh
pwd
php -v
composer2 --version
test -f artisan
test -f public/build/manifest.json
test -f .htaccess
composer2 install --no-dev --prefer-dist --no-interaction --optimize-autoloader
composer2 check-platform-reqs
cp .env.example .env
```

Jika `php -v` pada SSH berbeda dari PHP situs, sesuaikan versi PHP bawaan paket atau gunakan binary PHP 8.3+ secara eksplisit untuk **Composer dan Artisan**. Hostinger menyatakan versi PHP CLI mengikuti pengaturan bawaan paket, bukan versi situs. Jangan lanjut migrasi sebelum persyaratan Composer lulus. [Panduan PHP CLI Hostinger](https://www.hostinger.com/support/5792082-how-to-solve-common-composer-issues-at-hostinger/).

Isi `.env` pada server, bukan di repository. Nilai inti untuk situs sementara:

```dotenv
APP_NAME=SIGAP
APP_ENV=production
APP_DEBUG=false
APP_URL=https://NAMA-SITUS.hostingersite.com
APP_TIMEZONE=Asia/Jakarta
DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=NAMA_DATABASE_PERSIS_DARI_HPANEL
DB_USERNAME=NAMA_USER_PERSIS_DARI_HPANEL
DB_PASSWORD="KATA_SANDI_DATABASE"
SESSION_DRIVER=database
SESSION_SECURE_COOKIE=true
CACHE_STORE=database
QUEUE_CONNECTION=database
LOG_CHANNEL=daily
SIPABU_BACKUP_ENABLED=false
```

Isi `TURNSTILE_SITE_KEY` dan `TURNSTILE_SECRET_KEY` dari widget yang didaftarkan untuk alamat situs **sebelum membuka pelaporan**. Situs dan panel admin dapat online lebih dulu sementara formulir mahasiswa tetap ditutup. Buat `APP_KEY` hanya sekali untuk pemasangan baru dan simpan cadangan rahasianya.

```sh
php artisan key:generate
php artisan optimize:clear
php artisan migrate --force
php artisan db:seed --force
php artisan sipabu:create-admin
php artisan optimize
php artisan migrate:status
```

Jangan jalankan `DemoSeeder` pada database situs. Seeder utama menambahkan data master awal tanpa akun atau laporan contoh.

## 4. Periksa situs

Buka `/up`, `/login`, dan halaman admin lewat HTTPS. `/.env`, `/vendor/composer/installed.json`, dan `/storage/app/private/slips/...` harus menghasilkan 403 atau 404; jika ada yang dapat diunduh, hentikan penayangan dan perbaiki aturan web server. Periksa juga bahwa aset halaman termuat dan tidak ada kesalahan PHP atau JavaScript.

Masuk sebagai admin, isi rekening resmi, periksa fakultas, prodi, jenis pembayaran, serta aturan semester dan PMB. Periode baru tetap tertutup sampai admin membukanya. `php artisan sipabu:check` memang belum lulus selama pelaporan ditutup. Jalankan kembali setelah semua konfigurasi, HTTPS, Turnstile, dan uji alur selesai.

## 5. Pembaruan dari repository

Sebelum rilis berikutnya, cadangkan database, `storage/app/private/slips`, dan `.env`/`APP_KEY` ke tempat aman di luar hosting, lalu uji pemulihannya. Publikasikan commit yang berisi kode **dan** `public/build`. Deploy dari integrasi Git, lalu jalankan dari SSH:

```sh
composer2 install --no-dev --prefer-dist --no-interaction --optimize-autoloader
composer2 check-platform-reqs
php artisan optimize:clear
php artisan migrate --force
php artisan db:seed --force
php artisan optimize
php artisan migrate:status
php artisan sipabu:check
```

Pertahankan `.env`, `APP_KEY`, database, dan seluruh slip. Jangan gunakan `migrate:fresh`, `db:wipe`, atau `key:generate` pada pembaruan. Bila domain sementara diganti domain resmi, sesuaikan `APP_URL`, konfigurasi Turnstile, dan sertifikat HTTPS sebelum membuka pelaporan.
