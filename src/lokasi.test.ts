import contohBarang from '../data/barang.csv?raw'
import contohLokasi from '../data/lokasi.csv?raw'
import { parseBarang } from './barang'
import { parseLokasi, susunLabelRak } from './lokasi'

describe('parseLokasi', () => {
  it('membaca 13 lokasi contoh', () => {
    const { data, masalah } = parseLokasi(contohLokasi)
    expect(masalah).toEqual([])
    expect(data).toHaveLength(13)
    expect(data[0]).toEqual({ kode: 'A-01-1', zona: 'Gudang Kering', keterangan: 'Biji kopi - rak 1 bawah', baris: 2 })
  })

  it('menormalisasi kode, menolak duplikat dan kode tidak valid', () => {
    const { data, masalah } = parseLokasi('a-01 ,Gudang\nA-01,Dobel\nRAK 1,Spasi\n,Kosong')
    expect(data.map((l) => l.kode)).toEqual(['A-01'])
    expect(masalah.map((m) => [m.baris, m.pesan])).toEqual([
      [2, 'Lokasi A-01 duplikat (sudah dipakai di baris 1)'],
      [3, 'Lokasi "RAK 1" hanya boleh berisi huruf A–Z, angka, dan tanda -'],
      [4, 'Lokasi kosong'],
    ])
  })
})

describe('susunLabelRak', () => {
  const barang = parseBarang(contohBarang).data

  it('dengan daftar lokasi: urutan daftar, termasuk lokasi kosong', () => {
    const labels = susunLabelRak(parseLokasi(contohLokasi).data, barang)
    expect(labels).toHaveLength(13)
    expect(labels[0]).toEqual({ kode: 'A-01-1', zona: 'Gudang Kering', keterangan: 'Biji kopi - rak 1 bawah', jumlahBarang: 2 })
    expect(labels.find((l) => l.kode === 'E-02-1')?.jumlahBarang).toBe(0)
    expect(labels.reduce((n, l) => n + l.jumlahBarang, 0)).toBe(31)
  })

  it('tanpa daftar lokasi: diambil dari barang, unik dan terurut', () => {
    const labels = susunLabelRak([], barang)
    expect(labels.map((l) => l.kode)).toEqual([
      'A-01-1', 'A-01-2', 'A-02-1', 'B-01-1', 'B-01-2', 'C-01-1',
      'C-01-2', 'D-01-1', 'D-01-2', 'D-02-1', 'E-01-1', 'E-01-2',
    ])
    expect(labels.find((l) => l.kode === 'B-01-1')).toEqual({ kode: 'B-01-1', zona: '', keterangan: '', jumlahBarang: 4 })
  })
})
