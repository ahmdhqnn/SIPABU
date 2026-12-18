# Uji penerimaan SIPABU oleh kampus

Catat nama penguji, tanggal, perangkat, hasil, dan catatan tiap kasus. Gunakan data uji. Petugas keuangan menentukan kesesuaian mutasi dan SOP; pengembang memeriksa perilaku aplikasi.

| Kasus | Hasil yang diharapkan | Hasil kampus |
| --- | --- | --- |
| QR pada ponsel | Domain resmi dan HTTPS; formulir terbaca tanpa zoom | Belum diuji |
| Laporan mahasiswa | Identitas, kontak, rincian, dan slip tersimpan; kode dapat disalin dan kartu dicetak | Belum diuji |
| Laporan PMB | Nomor PMB diterima untuk jenis yang diizinkan | Belum diuji |
| Jenis pembayaran | Semua 24 jenis tersedia; SKS khusus FTI; aturan lain disetujui keuangan | Belum disahkan |
| Slip gabungan | Jumlah rincian sama dengan nominal slip; jumlah berbeda ditolak | Belum diuji |
| Unggah JPG, PNG, PDF | Gambar jelas; berkas sampai 2 MB diterima; tipe lain ditolak | Belum diuji |
| Koneksi lambat | Pengiriman ulang formulir tidak menggandakan laporan | Belum diuji |
| Cek status | Kode dan identitas harus cocok; QR tidak membawa identitas | Belum diuji |
| Dua petugas | Kunci petugas pertama dihormati; petugas kedua tidak dapat memutuskan | Belum diuji |
| Verifikasi | Petugas mencocokkan transaksi bank dan mengonfirmasi hasil pemeriksaan | Belum diuji |
| Penolakan dan revisi | Alasan jelas; rincian dapat diperbaiki; data dan bukti lama tersimpan | Belum diuji |
| Pembatalan admin | Alasan tercatat; bukti daring tidak lagi tersedia sebagai hasil terverifikasi | Belum diuji |
| Cetak hasil | Kertas/PDF terbaca; QR dapat dipindai; tidak menjanjikan pelunasan semua tagihan | Belum diuji |
| Excel | Tiga lembar; filter sesuai; NIM nol awal utuh; nominal cocok dengan pemeriksaan | Belum diuji |
| Akun petugas | Akun nyata dibuat; reset dan penonaktifan mencabut akses lama | Belum diuji |
| Gangguan layanan | Pesan gagal jelas; pengiriman gagal tidak dicatat sebagai berhasil | Belum diuji |
| Backup luar server | Basis data dan slip dapat dipulihkan ke lingkungan terpisah; durasinya dicatat | Belum diuji |
| Awal semester | Beban, waktu respons, batas IP, dan kapasitas disk sesuai kebutuhan kampus | Belum diuji |
| Penyerahan SIAKAD | Cara meneruskan hasil dan mengoreksi pencatatan disepakati | Belum disepakati |

Keuangan perlu menetapkan bank/kanal yang diterima, aturan fakultas selain SKS FTI, pembayaran lintas periode, cicilan, waktu layanan verifikasi, kontak bantuan, penanganan kode hilang, jalur setelah tiga revisi, retensi arsip, dan penanggung jawab SIAKAD. Target waktu dalam PRD belum merupakan hasil pengukuran perangkat dan jaringan kampus.


## Tambahan UAT bank tujuan

- Transfer dari bank asal berbeda ke setiap bank tujuan yang diaktifkan; pilih tujuan sesuai bukti.
- Teller pada setiap bank tujuan yang diaktifkan, termasuk pembayaran gabungan beberapa jenis biaya.
- Uji bank tujuan yang sama untuk PMB, UPP, SKS FTI dan jenis biaya lain sesuai fakultas/identitas.
- Cocokkan rekening dan nama penerima resmi dengan mutasi yang diperiksa petugas; konfirmasi cara menangani biaya transfer dan salah tujuan.
- Pastikan pilihan tujuan muncul konsisten di revisi, antrean, cetak dan Excel.
- Konfirmasi nomor rekening dan nama penerima BJB, BNI, dan BRI dari dokumen resmi sebelum aktivasi; tetapkan pemilik rekening dan kelayakan khusus BSI sebelum aktivasi.
