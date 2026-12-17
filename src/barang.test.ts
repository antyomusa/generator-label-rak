import contoh from '../data/barang.csv?raw'
import uji from '../data/barang-uji.csv?raw'
import { parseBarang, parseJumlah } from './barang'

describe('parseJumlah', () => {
  it.each([
    ['', 1],
    [' 3 ', 3],
    ['99', 99],
    ['0', null],
    ['100', null],
    ['dua', null],
    ['1.5', null],
    ['-1', null],
  ])('%j → %j', (teks, hasil) => {
    expect(parseJumlah(teks)).toBe(hasil)
  })
})

describe('parseBarang — data contoh', () => {
  it('31 barang valid tanpa masalah, total 65 label', () => {
    const { data, masalah } = parseBarang(contoh)
    expect(masalah).toEqual([])
    expect(data).toHaveLength(31)
    expect(data.reduce((n, b) => n + b.jumlah, 0)).toBe(65)
    expect(data[0]).toEqual({ sku: 'KOP-0001', nama: 'Biji Kopi Arabika Gayo 1 kg', lokasi: 'A-01-1', jumlah: 2, baris: 2 })
  })

  it('hasil tempel dari Excel (Tab, tanpa header) sama dengan CSV', () => {
    const tsv = contoh
      .trim()
      .split('\n')
      .slice(1)
      .map((b) => b.split(',').join('\t'))
      .join('\n')
    const dariTsv = parseBarang(tsv).data.map(({ baris: _, ...b }) => b)
    const dariCsv = parseBarang(contoh).data.map(({ baris: _, ...b }) => b)
    expect(dariTsv).toEqual(dariCsv)
  })
})

describe('parseBarang — kasus tepi (data/README.md)', () => {
  const { data, masalah } = parseBarang(uji)
  const errorBaris = (n: number) => masalah.filter((m) => m.baris === n && m.tingkat === 'error')

  it('SKU duplikat: baris 2 dicetak, baris 3 error', () => {
    expect(data.some((b) => b.baris === 2)).toBe(true)
    expect(errorBaris(3).map((m) => m.pesan)).toEqual(['SKU KOP-0001 duplikat (sudah dipakai di baris 2)'])
  })

  it('baris 4 dinormalisasi; nama berkoma & berkutip tetap utuh', () => {
    expect(data.find((b) => b.baris === 4)).toEqual({
      sku: 'KOP-0099',
      nama: 'Kopi, Susu & Gula Sachet "3in1" isi 20',
      lokasi: 'A-02-1',
      jumlah: 1,
      baris: 4,
    })
  })

  it('nama panjang tetap valid (dipotong oleh CSS, bukan ditolak)', () => {
    expect(data.some((b) => b.baris === 5)).toBe(true)
  })

  it.each([
    [6, 'Lokasi kosong'],
    [7, 'SKU kosong'],
    [8, 'SKU "CAFÉ-001" hanya boleh berisi huruf A–Z, angka, dan tanda -'],
    [9, 'Jumlah "0" harus bilangan bulat 1–99'],
    [10, 'Jumlah "dua" harus bilangan bulat 1–99'],
  ])('baris %i error: %s', (baris, pesan) => {
    expect(errorBaris(baris).map((m) => m.pesan)).toEqual([pesan])
    expect(data.some((b) => b.baris === baris)).toBe(false)
  })

  it('jumlah kosong dianggap 1, jumlah 40 valid, baris kosong diabaikan', () => {
    expect(data.find((b) => b.baris === 11)?.jumlah).toBe(1)
    expect(data.find((b) => b.baris === 14)?.jumlah).toBe(40)
    expect(masalah.some((m) => m.baris === 12)).toBe(false)
    expect(data.map((b) => b.baris)).toEqual([2, 4, 5, 11, 13, 14])
  })
})

describe('parseBarang — lokasi terdaftar', () => {
  it('lokasi di luar daftar → peringatan, barang tetap dicetak', () => {
    const { data, masalah } = parseBarang('KOP-1,Kopi,Z-99\nKOP-2,Teh,A-01', new Set(['A-01']))
    expect(data).toHaveLength(2)
    expect(masalah).toEqual([{ baris: 1, tingkat: 'peringatan', pesan: 'Lokasi Z-99 tidak ada di daftar lokasi' }])
  })

  it('daftar lokasi kosong → tidak ada peringatan', () => {
    expect(parseBarang('KOP-1,Kopi,Z-99', new Set()).masalah).toEqual([])
  })

  it('SKU lebih dari 20 karakter ditolak', () => {
    const { masalah } = parseBarang(`${'A'.repeat(21)},Kopi,A-01`)
    expect(masalah[0]?.pesan).toMatch(/lebih dari 20 karakter/)
  })
})
