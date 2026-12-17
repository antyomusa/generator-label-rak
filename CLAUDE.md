# Label Rak · Generator Label / Barcode

Halaman web statis, berdiri sendiri (tidak memakai backend POS).

## Stack
- Vite + TypeScript tanpa framework, CSS biasa (satuan mm untuk area cetak)
- `jsbarcode` (Code 128, SVG) dan `qrcode` (QR, SVG)
- Test: Vitest + jsdom

## Perintah
- `npm run dev` → http://localhost:5174
- `npm test`
- `npm run typecheck`

## Aturan
- Acuan: `docs/prd.md` dan `data/README.md`. Ubah dokumen dulu, baru kode
- Logika murni (parse, validasi, tata letak) dipisah dari DOM dan wajib ada test
- Teks UI & pesan error: Bahasa Indonesia
