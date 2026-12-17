import { buatKode, gambarBarcode, gambarQr } from './kode'
import { buatLabelBarang, buatLabelRak, susunHalaman } from './label'
import { UKURAN } from './tataLetak'

const barang = { sku: 'KOP-0001', nama: 'Biji Kopi Arabika', lokasi: 'A-01-1', jumlah: 1, baris: 2 }

describe('gambarBarcode', () => {
  it('menghasilkan SVG Code 128 yang bisa direntangkan, dengan quiet zone', () => {
    const svg = gambarBarcode('KOP-0001')
    expect(svg.tagName.toLowerCase()).toBe('svg')
    expect(svg.getAttribute('preserveAspectRatio')).toBe('none')
    expect(svg.hasAttribute('width')).toBe(false)
    // JsBarcode memilih encoding terpadat: "KOP-" di Code 128B (4 simbol), lalu pindah ke 128C
    // (1 simbol) untuk "00","01" (2 simbol). Start 11 + 7×11 + cek 11 + stop 13 = 112 modul,
    // ditambah quiet zone 2×10 = 132 modul.
    const viewBox = svg.getAttribute('viewBox')!.split(' ').map(Number)
    expect(viewBox[2]).toBe(132)
    expect(svg.querySelectorAll('rect').length).toBeGreaterThan(10)
  })
})

describe('gambarQr', () => {
  it('menghasilkan teks SVG', async () => {
    expect(await gambarQr('KOP-0001')).toMatch(/^<svg[\s\S]*<\/svg>\s*$/)
  })

  it('buatKode memakai cache untuk nilai yang sama', async () => {
    const cache = new Map<string, Promise<string>>()
    await buatKode('A-01', 'qr', cache)
    await buatKode('A-01', 'qr', cache)
    expect(cache.size).toBe(1)
  })
})

describe('buatLabelBarang', () => {
  it('berisi nama, SKU, lokasi, dan barcode', async () => {
    const el = await buatLabelBarang(barang, { jenisKode: 'barcode', logo: null })
    expect(el.className).toBe('label label-barang kode-barcode')
    expect(el.querySelector('.nama')?.textContent).toBe('Biji Kopi Arabika')
    expect(el.querySelector('.sku')?.textContent).toBe('SKU KOP-0001')
    expect(el.querySelector('.lokasi')?.textContent).toBe('A-01-1')
    expect(el.querySelector('.kode svg')?.getAttribute('aria-label')).toBe('Barcode KOP-0001')
    expect(el.querySelector('img.logo')).toBeNull()
  })

  it('mode QR dan logo', async () => {
    const el = await buatLabelBarang(barang, { jenisKode: 'qr', logo: 'data:image/png;base64,AAAA' })
    expect(el.classList.contains('kode-qr')).toBe(true)
    expect(el.querySelector('.kode svg')?.getAttribute('aria-label')).toBe('QR KOP-0001')
    expect(el.querySelector('img.logo')?.getAttribute('src')).toBe('data:image/png;base64,AAAA')
  })

  it('nama berisi HTML ditampilkan sebagai teks, bukan dijalankan', async () => {
    const el = await buatLabelBarang({ ...barang, nama: '<img src=x onerror=alert(1)>' }, { jenisKode: 'barcode', logo: null })
    expect(el.querySelector('.nama')?.textContent).toBe('<img src=x onerror=alert(1)>')
    expect(el.querySelectorAll('img')).toHaveLength(0)
  })
})

describe('buatLabelRak', () => {
  it('kode lokasi besar, keterangan, jumlah barang, dan barcode berisi kode lokasi', async () => {
    const el = await buatLabelRak(
      { kode: 'A-01-1', zona: 'Gudang Kering', keterangan: 'Biji kopi', jumlahBarang: 2 },
      { jenisKode: 'barcode', logo: null },
    )
    expect(el.querySelector('.kode-lokasi')?.textContent).toBe('A-01-1')
    expect(el.querySelector('.keterangan')?.textContent).toBe('Gudang Kering · Biji kopi')
    expect(el.querySelector('.isi')?.textContent).toBe('2 barang')
    expect(el.querySelector('.kode svg')?.getAttribute('aria-label')).toBe('Barcode A-01-1')
    expect(el.style.getPropertyValue('--n')).toBe('6')
  })

  it('lokasi tanpa barang ditandai Kosong; kode panjang memperkecil huruf', async () => {
    const el = await buatLabelRak(
      { kode: 'GUDANG-UTAMA-01', zona: '', keterangan: '', jumlahBarang: 0 },
      { jenisKode: 'barcode', logo: null },
    )
    expect(el.querySelector('.isi')?.textContent).toBe('Kosong')
    expect(el.style.getPropertyValue('--n')).toBe('15')
  })
})

describe('susunHalaman', () => {
  it('membagi label ke halaman A4 sesuai grid ukuran', () => {
    const labels = Array.from({ length: 25 }, () => document.createElement('div'))
    const halaman = susunHalaman(labels, UKURAN.sedang)
    expect(halaman).toHaveLength(2)
    expect(halaman[0]!.children).toHaveLength(21)
    expect(halaman[1]!.children).toHaveLength(4)
    expect(halaman[0]!.style.gridTemplateColumns).toBe('repeat(3, 64mm)')
    expect(halaman[0]!.style.gridTemplateRows).toBe('repeat(7, 38mm)')
  })
})
