import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'

export type JenisKode = 'barcode' | 'qr'

const SVG_NS = 'http://www.w3.org/2000/svg'
/** Quiet zone Code 128: minimal 10 modul di kiri & kanan agar mudah dipindai. */
const QUIET_ZONE = 10

/**
 * Gambar barcode Code 128 sebagai SVG vektor. Satu modul = 1 unit viewBox, jadi saat SVG
 * direntangkan selebar label, semua bar membesar sama rata (tetap terbaca).
 */
export function gambarBarcode(nilai: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg')
  let valid = true
  JsBarcode(svg, nilai, {
    format: 'CODE128',
    width: 1,
    height: 40,
    displayValue: false,
    margin: 0,
    marginLeft: QUIET_ZONE,
    marginRight: QUIET_ZONE,
    valid: (v: boolean) => {
      valid = v
    },
  })
  if (!valid) throw new Error(`"${nilai}" tidak bisa dijadikan barcode Code 128`)
  svg.removeAttribute('width')
  svg.removeAttribute('height')
  svg.removeAttribute('style')
  svg.setAttribute('preserveAspectRatio', 'none')
  svg.setAttribute('shape-rendering', 'crispEdges')
  svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', `Barcode ${nilai}`)
  return svg
}

/** Gambar QR code (error correction M, margin 2 modul) sebagai teks SVG. */
export function gambarQr(nilai: string): Promise<string> {
  return QRCode.toString(nilai, { type: 'svg', errorCorrectionLevel: 'M', margin: 2 })
}

/** Buat elemen kode (barcode atau QR). Hasil QR di-cache per nilai karena label bisa berulang. */
export async function buatKode(
  nilai: string,
  jenis: JenisKode,
  cacheQr: Map<string, Promise<string>> = new Map(),
): Promise<Element> {
  if (jenis === 'barcode') return gambarBarcode(nilai)
  let svgTeks = cacheQr.get(nilai)
  if (!svgTeks) {
    svgTeks = gambarQr(nilai)
    cacheQr.set(nilai, svgTeks)
  }
  const tmp = document.createElement('div')
  // Aman: teks SVG dibuat oleh pustaka qrcode, bukan dari input pengguna.
  tmp.innerHTML = await svgTeks
  const svg = tmp.querySelector('svg')!
  svg.setAttribute('shape-rendering', 'crispEdges')
  svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', `QR ${nilai}`)
  return svg
}
