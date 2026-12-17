# Generator Label Rak / Barcode

Aplikasi web yang mengubah daftar barang atau lokasi menjadi label siap cetak di kertas A4, lengkap dengan barcode (Code 128) atau QR code. Semua data diproses di browser, tanpa backend.

Tugas evaluasi AI Transformation Master Class – AI for Developer, topik 5.

## Cara menjalankan

Butuh Node.js 22.22.2 ke atas, atau 24.15 ke atas.

```bash
git clone https://github.com/antyomusa/generator-label-rak.git
cd generator-label-rak
npm install
npm run dev
```

Buka http://localhost:5174, lalu klik **Muat contoh**.

`index.html` tidak bisa dibuka langsung dengan klik dua kali, karena kodenya TypeScript dan perlu dijalankan lewat Vite.

## Fitur

Wajib:
- Input daftar barang dengan diketik atau ditempel (Excel, Google Sheets, CSV)
- Label berisi nama barang, SKU, lokasi, dan barcode
- Label tersusun dalam grid A4 dan otomatis pindah halaman
- Tombol **Cetak label** yang hanya mencetak area label

Tambahan:
- Pilihan barcode atau QR code
- Pilihan ukuran label: Kecil, Sedang, Besar, Rak
- Mode label rak: satu label per lokasi dengan kode lokasi besar
- Jumlah cetak per barang dan logo perusahaan
- Validasi per baris dengan pesan Bahasa Indonesia

## Mencetak

Di dialog cetak pilih kertas **A4**, skala **100%**, dan margin **None/Tidak ada**.

## Perintah lain

| Perintah | Fungsi |
|---|---|
| `npm test` | Menjalankan unit test |
| `npm run typecheck` | Memeriksa tipe TypeScript |
| `npm run build` | Membuat versi produksi di `dist/` |

## Dokumentasi

- [PRD](docs/prd.md)
- [Format dan data contoh](data/README.md)
- [Prompt history](docs/prompt-history.md)
