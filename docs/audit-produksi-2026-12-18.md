# Audit SIGAP setelah tayang di Hostinger — 18 Desember 2026

## Cakupan dan bukti

- Situs `https://sigapunsap.site/` dibuka langsung. Beranda, formulir, cek status, dashboard, antrean, dan lima menu admin tampil; judul halaman dan penanda navigasi sesuai.
- Tampilan 390 px dan 320 px diperiksa untuk portal dan panel staf. Tidak terlihat luapan horizontal halaman; tabel admin bergulir di dalam kartu.
- Formulir publik diperiksa sampai langkah unggah menggunakan identitas sintetis tanpa mengirim laporan atau berkas. Pilihan fakultas, program studi, dan jenis pembayaran berfungsi.
- Pemeriksaan HTTP tanpa sesi: `/`, `/up`, `/login` memberi 200; `/dashboard` mengarahkan ke login; `/.env` memberi 403; berkas vendor dan slip privat yang dicoba memberi 404. Ini pemeriksaan contoh URL, bukan pembuktian konfigurasi seluruh direktori server.
- Sebelum perubahan lokal, 59 tes backend / 652 asersi, TypeScript, build, Pint, audit Composer, dan audit npm produksi lulus. Setelah perubahan, 64 tes backend / 691 asersi, TypeScript, build, Pint, dan pemeriksaan diff lulus.
- Uji browser lokal dengan basis data SQLite dan penyimpanan sintetis terpisah memperlihatkan hanya kartu Teller BNI ketika hanya kanal itu yang siap. Prasetel membuka formulir dengan Teller BNI terpilih; formulir umum berlabel netral. Pada lebar 390 px, tombol aktif dan tidak ada luapan horizontal halaman. Tidak ada laporan dikirim.

## Temuan prioritas

1. **Kritis — rekening tujuan pada situs tayang semula tidak sesuai.** Saat audit awal, pelaporan terbuka dan hanya Teller BNI yang memiliki rekening lengkap; nomor serta nama penerimanya berbeda dari rincian BNI yang disampaikan pengguna. Setelah cadangan dan uji pemulihan, rekening Teller BNI dikoreksi. Tujuh kanal BJB/BNI lain juga diisi memakai rekening resmi yang disampaikan pengguna; delapan kanal kini lengkap. Kampus tetap perlu mencocokkan rincian tersebut dengan dokumen banknya.
2. **Tinggi — beranda semula menawarkan metode yang belum dapat dipilih.** Kartu Mobile/Internet Banking, ATM, dan transfer muncul meski kanal siap pakai hanya Teller BNI. Beranda kini mengikuti kanal siap pakai; delapan kanal BJB/BNI dan empat kanal BRI telah dilengkapi.
3. **Sedang — header HSTS semula tidak terlihat pada respons HTTPS.** Rilis menambahkan HSTS dan Permissions Policy; keduanya terlihat pada respons HTTPS setelah pemasangan.
4. **Sedang — rute penyajian dan unggah bawaan untuk disk privat tersedia di kode lama.** Rute ini mensyaratkan URL bertanda tangan, dan akses tanpa tanda tangan tidak berhasil pada pemeriksaan contoh. Rilis mematikannya karena slip sudah menggunakan rute `/media/slip/{report}` yang terproteksi.
5. **BSI belum siap operasi umum.** Empat kanal BSI ditambahkan dan diisi dengan nomor yang diberikan pengguna serta nama sementara `UNSAP`, tetapi tetap nonaktif. Ketentuan khusus Pascasarjana/rujukan tertentu dan nama pemilik rekening yang tepat perlu dipastikan sebelum aktivasi.

## Perubahan kode

- Kartu metode beranda hanya menampilkan metode dari kanal yang benar-benar siap pakai. Deskripsi bank tujuan mengikuti kanal tersebut tanpa mengulang nama bank. Formulir umum tidak lagi berlabel Mobile/Internet Banking secara keliru.
- Dukungan BRI/BSI ditambahkan ke validasi dan master data. Migrasi baru menambahkan kanal nonaktif tanpa menimpa kanal dan laporan lama. Nomor rekening dengan pemisah titik, spasi, atau tanda hubung dapat dimasukkan dan disimpan sebagai angka tanpa kehilangan nol awal. Kanal aktif yang belum memiliki pasangan nomor dan pemilik rekening kini menutup penerimaan laporan sampai diperbaiki atau dinonaktifkan; kanal yang belum lengkap tidak dapat diaktifkan melalui panel admin.
- Disk privat tidak menyediakan rute penyajian/unggah umum. Header HTTPS ditingkatkan. Tes untuk migrasi idempoten, privasi rute, dan header ditambahkan.

## Tindakan pada server

- Cadangan manual Hostinger pukul 22.46 mencakup berkas situs, `.env`/`APP_KEY`, dan basis data `u130324400_sigap_db`. Direktori privat dalam cadangan ada; saat audit server berisi 0 laporan dan belum ada slip pembayaran. Unduhan lewat tombol hPanel terhalang Edge, sehingga dibuat pula salinan SQL terpisah lewat SSH.
- Salinan SQL terkompresi berukuran 19.020 byte, dengan SHA-256 sama di server dan komputer lokal. Salinan tersebut dipulihkan ke MySQL lokal terisolasi: 19 tabel, 0 laporan, dan 8 kanal. Uji ini memverifikasi pemulihan basis data, bukan pemulihan penuh seluruh berkas Hostinger.
- Teller BNI dikoreksi melalui panel admin, lalu rekeningnya dibaca ulang di panel dan halaman publik. Tujuh kanal BJB/BNI yang semula aktif tetapi kosong dilengkapi dalam satu transaksi terkunci. Pembacaan ulang menunjukkan 4/4 kanal BNI dan 4/4 kanal BJB sesuai nomor serta nama pemilik yang diberikan pengguna; 8 kanal dapat ditawarkan. Tidak ada perubahan pada laporan karena jumlahnya 0.
- Kode dan aset dibawa ke server melalui integrasi Git, lalu migrasi BRI/BSI diterapkan. Empat kanal BRI diisi dan diaktifkan; empat kanal BSI diisi tetapi tetap nonaktif. Pembacaan ulang menunjukkan masing-masing 4/4 kanal BJB, BNI, BRI, dan BSI sesuai konfigurasi yang dimaksud; 12 kanal dapat ditawarkan, laporan tetap 0.
- `composer2 check-platform-reqs` dan `sipabu:check` lulus di server, termasuk seluruh migrasi, kunci Turnstile, rekening aktif lengkap, dan penyimpanan privat. HTTP `/up`, `/lapor`, `/cek-status`, serta aset build baru memberi 200; contoh URL `.env`, `.git`, log, dan berkas privat tetap memberi 403/404. Respons HTTPS kini memuat HSTS dan Permissions Policy.

## Batas verifikasi dan langkah rilis

- Pemulihan berkas penuh belum diuji. Pengiriman slip, penyelesaian Turnstile, verifikasi oleh dua petugas, ekspor Excel, dan cetak tidak diuji secara langsung di produksi karena akan memengaruhi data atau memerlukan bukti transaksi nyata.
- Kelayakan BSI untuk Pascasarjana/rujukan tertentu dan nama pemilik rekening BSI yang tepat masih harus dipastikan sebelum aktivasi. Rekening aktif tetap perlu dicocokkan dengan dokumen resmi bank kampus, bukan hanya rincian yang dikirim dalam percakapan.
