import { deteksiPemisah, parseTabel, petakanKolom } from './csv'

describe('deteksiPemisah', () => {
  it('mengenali Tab dari tempelan Excel', () => {
    expect(deteksiPemisah('KOP-1\tKopi\tA-01')).toBe('\t')
  })
  it('mengenali titik koma (CSV Excel lokal Indonesia)', () => {
    expect(deteksiPemisah('sku;nama;lokasi\nKOP-1;Kopi, Susu;A-01')).toBe(';')
  })
  it('default koma, dan koma di dalam kutip tidak dihitung', () => {
    expect(deteksiPemisah('KOP-1,"a;b;c",A-01')).toBe(',')
    expect(deteksiPemisah('satu kolom saja')).toBe(',')
  })
})

describe('parseTabel', () => {
  it('mendukung kutip, kutip ganda di dalam nilai, dan CRLF', () => {
    const hasil = parseTabel('a,"Kopi, Susu ""3in1""",c\r\nd,e,f')
    expect(hasil).toEqual([
      { nomor: 1, sel: ['a', 'Kopi, Susu "3in1"', 'c'] },
      { nomor: 2, sel: ['d', 'e', 'f'] },
    ])
  })
  it('mengabaikan baris kosong tapi nomor baris tetap sesuai teks asli', () => {
    const hasil = parseTabel('a,b\n\n , \nc,d\n')
    expect(hasil.map((b) => b.nomor)).toEqual([1, 4])
  })
  it('baris baru di dalam kutip tidak memecah baris', () => {
    const hasil = parseTabel('"satu\ndua",x\ny,z')
    expect(hasil).toEqual([
      { nomor: 1, sel: ['satu\ndua', 'x'] },
      { nomor: 3, sel: ['y', 'z'] },
    ])
  })
})

describe('petakanKolom', () => {
  const alias = { sku: 'sku', nama: 'nama', qty: 'jumlah' } as const
  const urutan = ['sku', 'nama', 'jumlah'] as const

  it('memakai header bila ada, urutan kolom bebas', () => {
    const hasil = petakanKolom(parseTabel('Nama,QTY,SKU\nKopi,2,KOP-1'), alias, urutan)
    expect(hasil).toEqual([{ nomor: 2, nilai: { sku: 'KOP-1', nama: 'Kopi', jumlah: '2' } }])
  })
  it('tanpa header memakai urutan bawaan dan mengisi kolom kurang dengan string kosong', () => {
    const hasil = petakanKolom(parseTabel('KOP-1, Kopi '), alias, urutan)
    expect(hasil).toEqual([{ nomor: 1, nilai: { sku: 'KOP-1', nama: 'Kopi', jumlah: '' } }])
  })
})
