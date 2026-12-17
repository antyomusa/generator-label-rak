/** Satu baris data: nomor baris di teks asli (mulai 1) dan isi selnya. */
export type Baris = { nomor: number; sel: string[] }

export type Pemisah = ',' | '\t' | ';'

/**
 * Tebak pemisah kolom dari baris pertama yang berisi:
 * Tab (tempel dari Excel/Sheets), titik koma (CSV Excel lokal Indonesia), atau koma.
 */
export function deteksiPemisah(teks: string): Pemisah {
  const baris = teks.split(/\r?\n/).find((b) => b.trim() !== '') ?? ''
  const hitung: Record<Pemisah, number> = { '\t': 0, ';': 0, ',': 0 }
  let dalamKutip = false
  for (const c of baris) {
    if (c === '"') dalamKutip = !dalamKutip
    else if (!dalamKutip && c in hitung) hitung[c as Pemisah]++
  }
  // Pilih yang paling sering muncul; saat seri prioritas Tab > ; > ,. Tidak ada sama sekali → koma.
  const urutan: Pemisah[] = ['\t', ';', ',']
  const terbaik = urutan.reduce((a, b) => (hitung[b] > hitung[a] ? b : a))
  return hitung[terbaik] > 0 ? terbaik : ','
}

/**
 * Parse teks CSV/TSV (mendukung tanda kutip ganda, "" sebagai kutip di dalam nilai,
 * dan baris baru di dalam kutip). Baris yang semua selnya kosong diabaikan.
 */
export function parseTabel(teks: string, pemisah: Pemisah = deteksiPemisah(teks)): Baris[] {
  const hasil: Baris[] = []
  let sel = ''
  let barisIni: string[] = []
  let dalamKutip = false
  let nomor = 1
  let nomorMulai = 1

  const tutupBaris = () => {
    barisIni.push(sel)
    if (barisIni.some((s) => s.trim() !== '')) hasil.push({ nomor: nomorMulai, sel: barisIni })
    barisIni = []
    sel = ''
  }

  for (let i = 0; i < teks.length; i++) {
    const c = teks[i]!
    if (dalamKutip) {
      if (c === '"') {
        if (teks[i + 1] === '"') {
          sel += '"'
          i++
        } else dalamKutip = false
      } else {
        if (c === '\n') nomor++
        sel += c
      }
    } else if (c === '"' && sel.trim() === '') {
      sel = ''
      dalamKutip = true
    } else if (c === pemisah) {
      barisIni.push(sel)
      sel = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && teks[i + 1] === '\n') i++
      tutupBaris()
      nomor++
      nomorMulai = nomor
    } else {
      sel += c
    }
  }
  tutupBaris()
  return hasil
}

/** Ubah nama header jadi bentuk baku: huruf kecil, spasi → garis bawah. */
const bakukan = (s: string) => s.trim().toLowerCase().replace(/\s+/g, '_')

/**
 * Petakan baris ke kolom bernama. Jika baris pertama adalah header (semua sel yang terisi
 * dikenali di `alias`), urutan kolom mengikuti header; jika tidak, mengikuti `urutan`.
 */
export function petakanKolom<K extends string>(
  baris: Baris[],
  alias: Record<string, K>,
  urutan: readonly K[],
): { nomor: number; nilai: Record<K, string> }[] {
  if (baris.length === 0) return []
  const pertama = baris[0]!.sel.map(bakukan)
  const terisi = pertama.filter((s) => s !== '')
  const adaHeader = terisi.length > 0 && terisi.every((s) => s in alias)
  const kolom: (K | undefined)[] = adaHeader ? pertama.map((s) => alias[s]) : [...urutan]
  const data = adaHeader ? baris.slice(1) : baris

  return data.map(({ nomor, sel }) => {
    const nilai = Object.fromEntries(urutan.map((k) => [k, ''])) as Record<K, string>
    sel.forEach((isi, i) => {
      const k = kolom[i]
      if (k && nilai[k] === '') nilai[k] = isi.trim()
    })
    return { nomor, nilai }
  })
}
