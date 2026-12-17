import type { Barang } from './barang'
import { buatKode, type JenisKode } from './kode'
import type { LabelRak } from './lokasi'
import { hitungGrid, KERTAS, type Ukuran } from './tataLetak'

export type OpsiLabel = {
  jenisKode: JenisKode
  /** Data URL gambar logo, atau null jika tanpa logo. */
  logo: string | null
  cacheQr?: Map<string, Promise<string>>
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, kelas: string, teks?: string) {
  const e = document.createElement(tag)
  e.className = kelas
  // textContent, bukan innerHTML: isi dari pengguna tidak pernah ditafsirkan sebagai HTML.
  if (teks !== undefined) e.textContent = teks
  return e
}

/** Pembungkus isi label: tempat padding & grid (lihat style.css). */
function dalam(...anak: HTMLElement[]) {
  const d = el('div', 'dalam')
  d.append(...anak)
  return d
}

function buatLogo(logo: string | null): HTMLImageElement | null {
  if (!logo) return null
  const img = el('img', 'logo')
  img.src = logo
  img.alt = ''
  return img
}

/** Label barang: nama, SKU, lokasi, dan barcode/QR berisi SKU. */
export async function buatLabelBarang(b: Barang, opsi: OpsiLabel): Promise<HTMLElement> {
  const label = el('div', `label label-barang kode-${opsi.jenisKode}`)

  const kepala = el('div', 'kepala')
  const logo = buatLogo(opsi.logo)
  if (logo) kepala.append(logo)
  const nama = el('div', 'nama', b.nama)
  nama.title = b.nama
  kepala.append(nama)

  const info = el('div', 'info')
  const sku = el('span', 'sku')
  sku.append('SKU ', el('b', '', b.sku))
  info.append(sku, el('span', 'lokasi', b.lokasi))

  const kode = el('div', 'kode')
  kode.append(await buatKode(b.sku, opsi.jenisKode, opsi.cacheQr))

  label.append(dalam(kepala, info, kode))
  return label
}

/** Label rak: kode lokasi besar + barcode/QR berisi kode lokasi. */
export async function buatLabelRak(l: LabelRak, opsi: OpsiLabel): Promise<HTMLElement> {
  const label = el('div', `label label-rak kode-${opsi.jenisKode}`)
  // Ukuran huruf kode lokasi menyesuaikan panjangnya agar tidak keluar label (lihat style.css).
  label.style.setProperty('--n', String(Math.max(l.kode.length, 6)))

  const teks = el('div', 'teks')
  const kepala = el('div', 'kepala')
  const logo = buatLogo(opsi.logo)
  if (logo) kepala.append(logo)
  const ket = [l.zona, l.keterangan].filter((s) => s !== '').join(' · ')
  kepala.append(el('span', 'keterangan', ket))
  const isi = l.jumlahBarang === 0 ? 'Kosong' : `${l.jumlahBarang} barang`
  teks.append(kepala, el('div', 'kode-lokasi', l.kode), el('div', 'isi', isi))

  const kode = el('div', 'kode')
  kode.append(await buatKode(l.kode, opsi.jenisKode, opsi.cacheQr))

  label.append(dalam(teks, kode))
  return label
}

/** Susun label ke halaman-halaman A4 (grid kolom × baris sesuai ukuran label). */
export function susunHalaman(labels: readonly HTMLElement[], ukuran: Ukuran): HTMLElement[] {
  const { kolom, baris, perHalaman } = hitungGrid(ukuran)
  const halaman: HTMLElement[] = []
  for (let i = 0; i < labels.length; i += perHalaman) {
    const h = el('div', 'halaman')
    h.style.padding = `${KERTAS.margin}mm`
    h.style.gap = `${KERTAS.jarak}mm`
    h.style.gridTemplateColumns = `repeat(${kolom}, ${ukuran.lebar}mm)`
    h.style.gridTemplateRows = `repeat(${baris}, ${ukuran.tinggi}mm)`
    h.append(...labels.slice(i, i + perHalaman))
    halaman.push(h)
  }
  return halaman
}
