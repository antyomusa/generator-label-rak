/** Kertas A4 dalam mm. Margin halaman dan jarak antar label sesuai docs/prd.md. */
export const KERTAS = { lebar: 210, tinggi: 297, margin: 7, jarak: 2 } as const

export type IdUkuran = 'kecil' | 'sedang' | 'besar' | 'rak'
export type Ukuran = { nama: string; lebar: number; tinggi: number }

export const UKURAN: Record<IdUkuran, Ukuran> = {
  kecil: { nama: 'Kecil', lebar: 50, tinggi: 25 },
  sedang: { nama: 'Sedang', lebar: 64, tinggi: 38 },
  besar: { nama: 'Besar', lebar: 96, tinggi: 55 },
  rak: { nama: 'Rak', lebar: 196, tinggi: 65 },
}

export type Grid = { kolom: number; baris: number; perHalaman: number }

/** Berapa label muat dalam satu A4 (kolom × baris). */
export function hitungGrid(u: Ukuran): Grid {
  const muat = (ruang: number, ukuran: number) =>
    Math.max(0, Math.floor((ruang - 2 * KERTAS.margin + KERTAS.jarak) / (ukuran + KERTAS.jarak)))
  const kolom = muat(KERTAS.lebar, u.lebar)
  const baris = muat(KERTAS.tinggi, u.tinggi)
  return { kolom, baris, perHalaman: kolom * baris }
}

/** Ulangi tiap barang sebanyak `jumlah`-nya (jumlah cetak per barang). */
export function perbanyak<T extends { jumlah: number }>(daftar: readonly T[]): T[] {
  return daftar.flatMap((x) => Array.from({ length: x.jumlah }, () => x))
}

/** Potong daftar menjadi halaman berisi maksimal `perHalaman` item. */
export function bagiHalaman<T>(daftar: readonly T[], perHalaman: number): T[][] {
  if (perHalaman < 1) throw new Error('perHalaman minimal 1')
  const halaman: T[][] = []
  for (let i = 0; i < daftar.length; i += perHalaman) halaman.push(daftar.slice(i, i + perHalaman))
  return halaman
}
