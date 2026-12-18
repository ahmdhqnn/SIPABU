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
2. **Tinggi — beranda menawarkan metode yang belum dapat dipilih.** Kartu Mobile/Internet Banking, ATM, dan transfer muncul meski kanal siap pakai hanya Teller BNI. Kode lokal diperbaiki agar kartu metode dan bank tujuan mengikuti kanal siap pakai.
3. **Sedang — header HSTS belum terlihat pada respons HTTPS.** Kode lokal menambahkan HSTS dan Permissions Policy. Hasil di server perlu diperiksa lagi setelah rilis.
4. **Sedang — rute penyajian dan unggah bawaan untuk disk privat tersedia di kode lama.** Rute ini mensyaratkan URL bertanda tangan, dan akses tanpa tanda tangan tidak berhasil pada pemeriksaan contoh. Kode lokal mematikannya karena slip sudah menggunakan rute `/media/slip/{report}` yang terproteksi.
5. **Cakupan bank baru belum siap operasi.** BRI dan BSI diminta pengguna saat audit. Kode lokal menambahkan kanal nonaktif tanpa nomor rekening. Ketentuan khusus BSI, nama pemilik rekening, dan verifikasi rekening resmi masih harus diselesaikan sebelum aktivasi.

## Perubahan lokal

- Kartu metode beranda hanya menampilkan metode dari kanal yang benar-benar siap pakai. Deskripsi bank tujuan mengikuti kanal tersebut. Formulir umum tidak lagi berlabel Mobile/Internet Banking secara keliru.
- Dukungan BRI/BSI ditambahkan ke validasi dan master data. Migrasi baru menambahkan kanal nonaktif tanpa menimpa kanal dan laporan lama. Nomor rekening dengan pemisah titik, spasi, atau tanda hubung dapat dimasukkan dan disimpan sebagai angka tanpa kehilangan nol awal. Kanal aktif yang belum memiliki pasangan nomor dan pemilik rekening kini menutup penerimaan laporan sampai diperbaiki atau dinonaktifkan; kanal yang belum lengkap tidak dapat diaktifkan melalui panel admin.
- Disk privat tidak menyediakan rute penyajian/unggah umum. Header HTTPS ditingkatkan. Tes untuk migrasi idempoten, privasi rute, dan header ditambahkan.

## Tindakan pada server

- Cadangan manual Hostinger pukul 22.46 mencakup berkas situs, `.env`/`APP_KEY`, dan basis data `u130324400_sigap_db`. Direktori privat dalam cadangan ada; saat audit server berisi 0 laporan dan belum ada slip pembayaran. Unduhan lewat tombol hPanel terhalang Edge, sehingga dibuat pula salinan SQL terpisah lewat SSH.
- Salinan SQL terkompresi berukuran 19.020 byte, dengan SHA-256 sama di server dan komputer lokal. Salinan tersebut dipulihkan ke MySQL lokal terisolasi: 19 tabel, 0 laporan, dan 8 kanal. Uji ini memverifikasi pemulihan basis data, bukan pemulihan penuh seluruh berkas Hostinger.
- Teller BNI dikoreksi melalui panel admin, lalu rekeningnya dibaca ulang di panel dan halaman publik. Tujuh kanal BJB/BNI yang semula aktif tetapi kosong dilengkapi dalam satu transaksi terkunci. Pembacaan ulang menunjukkan 4/4 kanal BNI dan 4/4 kanal BJB sesuai nomor serta nama pemilik yang diberikan pengguna; 8 kanal dapat ditawarkan. Tidak ada perubahan pada laporan karena jumlahnya 0.

## Batas verifikasi dan langkah rilis

- SSH tersedia; migrasi versi yang tayang berstatus *Ran* dan worktree server bersih pada commit `64677bc`. Pemeriksaan log server, hasil `sipabu:check` setelah rilis, dan pemulihan berkas penuh masih harus diselesaikan. Pengiriman slip, penyelesaian Turnstile, verifikasi oleh dua petugas, ekspor Excel, dan cetak tidak diuji secara langsung di produksi karena akan memengaruhi data atau memerlukan bukti transaksi nyata.
- Saat rilis kode: terapkan kode dan aset yang sesuai, jalankan migrasi, cek `migrate:status` dan `sipabu:check`, lalu ulangi uji HTTP dan alur publik. Kelayakan BSI untuk Pascasarjana/rujukan tertentu dan nama pemilik rekening BSI yang tepat masih harus dipastikan sebelum aktivasi.
