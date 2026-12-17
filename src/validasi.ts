export type Masalah = { baris: number; tingkat: 'error' | 'peringatan'; pesan: string }

export type HasilParse<T> = { data: T[]; masalah: Masalah[] }

export const PANJANG_KODE_MAKS = 20
const POLA_KODE = /^[A-Z0-9-]+$/

/** SKU dan kode lokasi: trim lalu huruf besar. */
export const normalisasiKode = (s: string) => s.trim().toUpperCase()

/**
 * Cek SKU / kode lokasi yang sudah dinormalisasi. Hanya A–Z, 0–9, dan `-` agar aman untuk
 * Code 128 dan mudah dibaca. Mengembalikan pesan error, atau null bila valid.
 */
export function cekKode(label: 'SKU' | 'Lokasi', kode: string): string | null {
  if (kode === '') return `${label} kosong`
  if (kode.length > PANJANG_KODE_MAKS)
    return `${label} "${kode}" lebih dari ${PANJANG_KODE_MAKS} karakter`
  if (!POLA_KODE.test(kode))
    return `${label} "${kode}" hanya boleh berisi huruf A–Z, angka, dan tanda -`
  return null
}
