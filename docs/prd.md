# PRD — Generator Label Rak / Barcode

## Masalah
Label rak dan barang sering rusak, hilang, atau ditulis tangan sehingga sulit dibaca dan tidak bisa dipindai.

## Solusi
Halaman web (tanpa backend) yang mengubah daftar barang/lokasi yang diketik atau ditempel menjadi
label siap cetak di kertas A4, lengkap dengan barcode Code 128 atau QR code. Semua data diproses di
browser dan tidak dikirim ke mana pun.

## Fitur
| # | Fitur | Prioritas |
|---|---|---|
| F1 | Input daftar barang: ketik atau tempel dari Excel/Sheets/CSV | Wajib |
| F2 | Setiap label berisi nama barang, SKU, lokasi, dan barcode (isi barcode = SKU) | Wajib |
| F3 | Label tersusun dalam grid A4 (210 × 297 mm), otomatis pindah halaman | Wajib |
| F4 | Tombol **Cetak** yang hanya mencetak area label | Wajib |
| F5 | Pilihan Barcode (Code 128) atau QR code | Tambahan |
| F6 | Pilihan ukuran label | Tambahan |
| F7 | Mode label rak: satu label per lokasi, kode lokasi besar, isi kode = kode lokasi | Tambahan |
| F8 | Jumlah cetak per barang (kolom `jumlah`) | Tambahan |
| F9 | Logo perusahaan (unggah gambar, tampil di setiap label, tidak disimpan) | Tambahan |

## Format input
Lihat `../data/README.md`. Ringkasnya:
- Pemisah kolom dideteksi otomatis: Tab (tempel dari Excel), titik koma (CSV Excel lokal Indonesia), atau koma.
- Baris header opsional. Jika ada (`sku,nama,lokasi,jumlah`), urutan kolom bebas.
  Alias header yang dikenali: `kode`→sku, `nama_barang`/`barang`→nama, `rak`→lokasi, `qty`→jumlah.
  Tanpa header, urutan dianggap `sku, nama, lokasi, jumlah`.
- Input lokasi (`kode_lokasi,zona,keterangan`) opsional. Di mode label rak, jika kosong, lokasi diambil dari daftar barang.

## Validasi (per baris, pesan Bahasa Indonesia)
| Kasus | Tingkat | Akibat |
|---|---|---|
| SKU / nama / lokasi kosong | Error | Baris tidak dicetak |
| SKU / lokasi berisi selain A–Z, 0–9, `-`, atau lebih dari 20 karakter | Error | Baris tidak dicetak |
| SKU duplikat | Error | Kemunculan kedua dst. tidak dicetak |
| Jumlah bukan bilangan bulat 1–99 | Error | Baris tidak dicetak |
| Jumlah kosong | — | Dianggap 1 |
| Lokasi tidak ada di daftar lokasi (hanya jika daftar lokasi diisi) | Peringatan | Tetap dicetak |
| Baris kosong | — | Diabaikan |

SKU dan lokasi di-trim dan diubah ke huruf besar sebelum divalidasi.

## Ukuran label (mm)
Margin halaman 7 mm, jarak antar label 2 mm.
| Preset | Ukuran | Per A4 |
|---|---|---|
| Kecil | 50 × 25 | 3 × 10 = 30 |
| Sedang (default) | 64 × 38 | 3 × 7 = 21 |
| Besar | 96 × 55 | 2 × 5 = 10 |
| Rak | 196 × 65 | 1 × 4 = 4 |

## Syarat bisa dipindai kamera HP
- Code 128 dengan quiet zone 10 modul di kiri dan kanan; bar digambar sebagai vektor (SVG) agar tajam saat dicetak.
- QR dengan error correction `M` dan margin 2 modul.
- Pada label Kecil (lebar isi ±46 mm), SKU `KOP-0001` = 132 modul termasuk quiet zone, sehingga lebar
  modul ±0,35 mm (di atas batas aman ±0,25 mm untuk kamera HP).

## Di luar cakupan
Simpan data ke server, integrasi dengan database POS, format barcode lain (EAN-13 dsb.).
