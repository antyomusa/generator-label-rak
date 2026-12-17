import { parseBarang, type Barang } from './barang'
import { parseLokasi, susunLabelRak, type LabelRak } from './lokasi'
import { bagiHalaman, hitungGrid, perbanyak, UKURAN, type IdUkuran } from './tataLetak'
import type { Masalah } from './validasi'

export type Mode = 'barang' | 'rak'

export type InputCetak = { mode: Mode; teksBarang: string; teksLokasi: string; ukuran: IdUkuran }

export type IsiLabel = { jenis: 'barang'; data: Barang } | { jenis: 'rak'; data: LabelRak }

export type Rencana = {
  labels: IsiLabel[]
  /** Masalah input barang dan input lokasi, dengan sumbernya. */
  masalah: (Masalah & { sumber: 'barang' | 'lokasi' })[]
  jumlahBarang: number
  jumlahLabel: number
  jumlahHalaman: number
  perHalaman: number
}

/** Ubah isi form menjadi rencana cetak (tanpa DOM, agar mudah dites). */
export function siapkanCetak(input: InputCetak): Rencana {
  const lokasi = parseLokasi(input.teksLokasi)
  const kodeLokasi = new Set(lokasi.data.map((l) => l.kode))
  const barang = parseBarang(input.teksBarang, kodeLokasi)

  const labels: IsiLabel[] =
    input.mode === 'barang'
      ? perbanyak(barang.data).map((data) => ({ jenis: 'barang', data }))
      : susunLabelRak(lokasi.data, barang.data).map((data) => ({ jenis: 'rak', data }))

  const { perHalaman } = hitungGrid(UKURAN[input.ukuran])
  return {
    labels,
    masalah: [
      ...barang.masalah.map((m) => ({ ...m, sumber: 'barang' as const })),
      ...lokasi.masalah.map((m) => ({ ...m, sumber: 'lokasi' as const })),
    ],
    jumlahBarang: barang.data.length,
    jumlahLabel: labels.length,
    jumlahHalaman: bagiHalaman(labels, perHalaman).length,
    perHalaman,
  }
}
