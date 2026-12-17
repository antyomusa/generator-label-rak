import type { Barang } from './barang'
import { parseTabel, petakanKolom } from './csv'
import { cekKode, normalisasiKode, type HasilParse, type Masalah } from './validasi'

export type Lokasi = { kode: string; zona: string; keterangan: string; baris: number }

/** Data satu label rak: satu label per lokasi. */
export type LabelRak = { kode: string; zona: string; keterangan: string; jumlahBarang: number }

type Kolom = 'kode' | 'zona' | 'keterangan'
const URUTAN: readonly Kolom[] = ['kode', 'zona', 'keterangan']
const ALIAS: Record<string, Kolom> = {
  kode_lokasi: 'kode',
  kode: 'kode',
  lokasi: 'kode',
  rak: 'kode',
  zona: 'zona',
  area: 'zona',
  keterangan: 'keterangan',
  ket: 'keterangan',
}

export function parseLokasi(teks: string): HasilParse<Lokasi> {
  const data: Lokasi[] = []
  const masalah: Masalah[] = []
  const dipakai = new Map<string, number>()

  for (const { nomor, nilai } of petakanKolom(parseTabel(teks), ALIAS, URUTAN)) {
    const kode = normalisasiKode(nilai.kode)
    let error = cekKode('Lokasi', kode)
    if (!error && dipakai.has(kode))
      error = `Lokasi ${kode} duplikat (sudah dipakai di baris ${dipakai.get(kode)})`
    if (error) {
      masalah.push({ baris: nomor, tingkat: 'error', pesan: error })
      continue
    }
    dipakai.set(kode, nomor)
    data.push({ kode, zona: nilai.zona, keterangan: nilai.keterangan, baris: nomor })
  }
  return { data, masalah }
}

/**
 * Susun label rak. Jika daftar lokasi diisi, urutannya mengikuti daftar itu (termasuk lokasi
 * tanpa barang). Jika kosong, lokasi diambil dari daftar barang dan diurutkan menurut kode.
 */
export function susunLabelRak(lokasi: readonly Lokasi[], barang: readonly Barang[]): LabelRak[] {
  const hitung = new Map<string, number>()
  for (const b of barang) hitung.set(b.lokasi, (hitung.get(b.lokasi) ?? 0) + 1)

  if (lokasi.length > 0) {
    return lokasi.map((l) => ({
      kode: l.kode,
      zona: l.zona,
      keterangan: l.keterangan,
      jumlahBarang: hitung.get(l.kode) ?? 0,
    }))
  }
  return [...hitung.keys()]
    .sort((a, b) => a.localeCompare(b))
    .map((kode) => ({ kode, zona: '', keterangan: '', jumlahBarang: hitung.get(kode)! }))
}
