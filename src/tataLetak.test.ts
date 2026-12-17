import { bagiHalaman, hitungGrid, KERTAS, perbanyak, UKURAN } from './tataLetak'

describe('hitungGrid', () => {
  it.each([
    ['kecil', 3, 10, 30],
    ['sedang', 3, 7, 21],
    ['besar', 2, 5, 10],
    ['rak', 1, 4, 4],
  ] as const)('%s → %i × %i = %i per A4 (sesuai docs/prd.md)', (id, kolom, baris, perHalaman) => {
    expect(hitungGrid(UKURAN[id])).toEqual({ kolom, baris, perHalaman })
  })

  it.each(Object.entries(UKURAN))('grid %s muat di dalam A4 dengan margin', (_, u) => {
    const { kolom, baris } = hitungGrid(u)
    const lebar = kolom * u.lebar + (kolom - 1) * KERTAS.jarak + 2 * KERTAS.margin
    const tinggi = baris * u.tinggi + (baris - 1) * KERTAS.jarak + 2 * KERTAS.margin
    expect(lebar).toBeLessThanOrEqual(KERTAS.lebar)
    expect(tinggi).toBeLessThanOrEqual(KERTAS.tinggi)
  })

  it('label lebih besar dari kertas → 0 per halaman', () => {
    expect(hitungGrid({ nama: 'x', lebar: 300, tinggi: 10 }).perHalaman).toBe(0)
  })
})

describe('perbanyak', () => {
  it('mengulang item sesuai jumlah, urutan tetap', () => {
    const hasil = perbanyak([
      { id: 'a', jumlah: 2 },
      { id: 'b', jumlah: 1 },
    ])
    expect(hasil.map((x) => x.id)).toEqual(['a', 'a', 'b'])
  })
})

describe('bagiHalaman', () => {
  it('memotong per halaman, sisa di halaman terakhir', () => {
    expect(bagiHalaman([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
    expect(bagiHalaman([], 21)).toEqual([])
  })
  it('perHalaman < 1 ditolak', () => {
    expect(() => bagiHalaman([1], 0)).toThrow()
  })
})
