import contohBarang from '../data/barang.csv?raw'
import ujiBarang from '../data/barang-uji.csv?raw'
import contohLokasi from '../data/lokasi.csv?raw'
import { siapkanCetak } from './siapkan'

describe('siapkanCetak', () => {
  it('mode barang: 65 label, 4 halaman A4 untuk ukuran sedang (21/halaman)', () => {
    const r = siapkanCetak({ mode: 'barang', teksBarang: contohBarang, teksLokasi: contohLokasi, ukuran: 'sedang' })
    expect(r).toMatchObject({ jumlahBarang: 31, jumlahLabel: 65, jumlahHalaman: 4, perHalaman: 21, masalah: [] })
    expect(r.labels.every((l) => l.jenis === 'barang')).toBe(true)
  })

  it('mode rak: satu label per lokasi, 13 label = 4 halaman ukuran rak', () => {
    const r = siapkanCetak({ mode: 'rak', teksBarang: contohBarang, teksLokasi: contohLokasi, ukuran: 'rak' })
    expect(r).toMatchObject({ jumlahLabel: 13, jumlahHalaman: 4, perHalaman: 4 })
    expect(r.labels.every((l) => l.jenis === 'rak')).toBe(true)
  })

  it('data uji: error dari barang ikut dilaporkan dengan sumbernya', () => {
    const r = siapkanCetak({ mode: 'barang', teksBarang: ujiBarang, teksLokasi: contohLokasi, ukuran: 'kecil' })
    expect(r.jumlahBarang).toBe(6)
    expect(r.masalah.filter((m) => m.tingkat === 'error')).toHaveLength(6)
    expect(r.masalah.every((m) => m.sumber === 'barang')).toBe(true)
    // 1 + 1 + 1 + 1 + 1 + 40 label, 30 per halaman kecil
    expect(r).toMatchObject({ jumlahLabel: 45, jumlahHalaman: 2 })
  })

  it('input kosong: tidak ada label', () => {
    const r = siapkanCetak({ mode: 'barang', teksBarang: '', teksLokasi: '', ukuran: 'sedang' })
    expect(r).toMatchObject({ jumlahLabel: 0, jumlahHalaman: 0, masalah: [] })
  })
})
