# Data Contoh — Generator Label Rak / Barcode

Tema: gudang & rak toko kedai kopi (sejalan dengan produk POS).

| File | Isi | Dipakai untuk |
|---|---|---|
| `barang.csv` | 31 barang valid | Demo utama: label barang (nama, SKU, lokasi, barcode) |
| `lokasi.csv` | 13 lokasi | Mode label rak: satu label per lokasi, kode besar |
| `barang-uji.csv` | 13 baris kasus tepi | Uji validasi input & tampilan |

## Format `barang.csv`
Header opsional (`sku,nama,lokasi,jumlah`); tanpa header urutan kolom dianggap seperti itu. Aturan lengkap: `../docs/prd.md`. Pemisah koma; nilai yang mengandung koma diberi tanda kutip ganda.
Aplikasi mendeteksi pemisah otomatis: koma, Tab (hasil tempel dari Excel/Sheets), atau titik koma (CSV Excel lokal Indonesia).

| Kolom | Aturan |
|---|---|
| `sku` | Wajib, unik, huruf besar A–Z, angka, `-`. Pola `XXX-0000`. Di-trim & di-uppercase |
| `nama` | Wajib. Teks bebas; nama panjang dipotong/dikecilkan di label |
| `lokasi` | Wajib, huruf A–Z, angka, `-`. Pola `Zona-Rak-Tingkat`, mis. `A-01-2`. Jika daftar lokasi diisi dan kodenya tidak ada di sana → peringatan (tetap dicetak) |
| `jumlah` | Jumlah label dicetak. Bilangan bulat 1–99; kosong = 1 |

Prefiks SKU: `KOP` kopi · `TEH` teh · `SIR` sirup/saus · `GUL` gula · `SUS` susu · `MKN` bahan makanan · `KMS` kemasan · `RTL` barang retail.

## Format `lokasi.csv`
`kode_lokasi,zona,keterangan`. Zona: A–B Gudang Kering, C Chiller, D Gudang Kemasan, E Rak Toko.
`E-02-1` sengaja tidak punya barang (label rak tetap harus bisa dicetak).

## Kenapa format ini aman dipindai kamera HP
- Isi barcode hanya ASCII huruf besar, angka, `-`, sehingga cocok untuk **Code 128** (barcode 1D) dan QR.
- SKU pendek (8 karakter), jadi barcode tidak terlalu rapat di label kecil.
- Lokasi juga ASCII pendek (6 karakter), jadi bisa dijadikan barcode/QR di mode label rak.

## Kasus di `barang-uji.csv` → perilaku yang diharapkan
| Baris | Kasus | Harapan |
|---|---|---|
| 2–3 | SKU `KOP-0001` dobel | Baris 3 error duplikat, baris 2 tetap dicetak |
| 4 | SKU huruf kecil + spasi, nama berkoma & berkutip, lokasi huruf kecil | Dinormalisasi → `KOP-0099`, `A-02-1`; nama utuh |
| 5 | Nama sangat panjang | Teks dipotong/dikecilkan, tidak keluar label |
| 6 | Lokasi kosong | Error |
| 7 | SKU kosong | Error |
| 8 | SKU `CAFÉ-001` (non-ASCII) | Error dengan pesan karakter yang diizinkan |
| 9 | Jumlah `0` | Error |
| 10 | Jumlah `dua` | Error |
| 11 | Jumlah kosong | Dianggap 1 |
| 12 | Baris kosong | Diabaikan |
| 14 | Jumlah 40 | Valid; label menyebar ke beberapa halaman A4 |
