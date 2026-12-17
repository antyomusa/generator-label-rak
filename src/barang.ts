import { parseTabel, petakanKolom } from './csv'
import { cekKode, normalisasiKode, type HasilParse, type Masalah } from './validasi'

export type Barang = { sku: string; nama: string; lokasi: string; jumlah: number; baris: number }

type Kolom = 'sku' | 'nama' | 'lokasi' | 'jumlah'
const URUTAN: readonly Kolom[] = ['sku', 'nama', 'lokasi', 'jumlah']
const ALIAS: Record<string, Kolom> = {
  sku: 'sku',
  kode: 'sku',
  kode_barang: 'sku',
  nama: 'nama',
  nama_barang: 'nama',
  barang: 'nama',
  lokasi: 'lokasi',
  rak: 'lokasi',
  kode_lokasi: 'lokasi',
  jumlah: 'jumlah',
  qty: 'jumlah',
}

export const JUMLAH_MAKS = 99

/** Kosong = 1. Selain bilangan bulat 1–99 → null. */
export function parseJumlah(teks: string): number | null {
  const t = teks.trim()
  if (t === '') return 1
  if (!/^\d+$/.test(t)) return null
  const n = Number(t)
  return n >= 1 && n <= JUMLAH_MAKS ? n : null
}

/**
 * Parse daftar barang yang diketik/ditempel. Baris dengan error tidak masuk `data`.
 * Jika `lokasiTerdaftar` berisi, lokasi di luar daftar itu diberi peringatan (tetap masuk).
 */
export function parseBarang(teks: string, lokasiTerdaftar?: ReadonlySet<string>): HasilParse<Barang> {
  const data: Barang[] = []
  const masalah: Masalah[] = []
  const skuDipakai = new Map<string, number>()

  for (const { nomor, nilai } of petakanKolom(parseTabel(teks), ALIAS, URUTAN)) {
    const sku = normalisasiKode(nilai.sku)
    const lokasi = normalisasiKode(nilai.lokasi)
    const nama = nilai.nama.replace(/\s+/g, ' ').trim()
    const jumlah = parseJumlah(nilai.jumlah)

    const error: string[] = []
    const errSku = cekKode('SKU', sku)
    if (errSku) error.push(errSku)
    else if (skuDipakai.has(sku))
      error.push(`SKU ${sku} duplikat (sudah dipakai di baris ${skuDipakai.get(sku)})`)
    if (nama === '') error.push('Nama barang kosong')
    const errLokasi = cekKode('Lokasi', lokasi)
    if (errLokasi) error.push(errLokasi)
    if (jumlah === null)
      error.push(`Jumlah "${nilai.jumlah.trim()}" harus bilangan bulat 1–${JUMLAH_MAKS}`)

    if (error.length > 0) {
      masalah.push(...error.map((pesan) => ({ baris: nomor, tingkat: 'error' as const, pesan })))
      continue
    }

    skuDipakai.set(sku, nomor)
    if (lokasiTerdaftar && lokasiTerdaftar.size > 0 && !lokasiTerdaftar.has(lokasi)) {
      masalah.push({ baris: nomor, tingkat: 'peringatan', pesan: `Lokasi ${lokasi} tidak ada di daftar lokasi` })
    }
    data.push({ sku, nama, lokasi, jumlah: jumlah!, baris: nomor })
  }
  return { data, masalah }
}
