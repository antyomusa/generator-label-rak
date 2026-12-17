import './style.css'
import contohBarang from '../data/barang.csv?raw'
import ujiBarang from '../data/barang-uji.csv?raw'
import contohLokasi from '../data/lokasi.csv?raw'
import type { JenisKode } from './kode'
import { buatLabelBarang, buatLabelRak, susunHalaman, type OpsiLabel } from './label'
import { siapkanCetak, type Mode } from './siapkan'
import { UKURAN, type IdUkuran } from './tataLetak'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

const inputBarang = $<HTMLTextAreaElement>('input-barang')
const inputLokasi = $<HTMLTextAreaElement>('input-lokasi')
const bagianLokasi = $<HTMLDetailsElement>('bagian-lokasi')
const pilihUkuran = $<HTMLSelectElement>('ukuran')
const inputLogo = $<HTMLInputElement>('logo')
const tombolHapusLogo = $<HTMLButtonElement>('hapus-logo')
const tombolCetak = $<HTMLButtonElement>('cetak')
const ringkasan = $<HTMLParagraphElement>('ringkasan')
const bagianMasalah = $<HTMLElement>('bagian-masalah')
const daftarMasalah = $<HTMLUListElement>('daftar-masalah')
const areaCetak = $<HTMLElement>('area-cetak')
const pesanKosong = $<HTMLParagraphElement>('pesan-kosong')

let logo: string | null = null
const cacheQr = new Map<string, Promise<string>>()

for (const [id, u] of Object.entries(UKURAN)) {
  const opt = new Option(`${u.nama} — ${u.lebar} × ${u.tinggi} mm`, id)
  pilihUkuran.add(opt)
}
pilihUkuran.value = 'sedang'

const nilaiRadio = (nama: string) =>
  (document.querySelector(`input[name="${nama}"]:checked`) as HTMLInputElement).value

/** Nomor render terakhir; render lama yang selesai belakangan dibuang. */
let nomorRender = 0

async function render() {
  const nomor = ++nomorRender
  const mode = nilaiRadio('mode') as Mode
  const ukuran = pilihUkuran.value as IdUkuran
  const rencana = siapkanCetak({
    mode,
    teksBarang: inputBarang.value,
    teksLokasi: inputLokasi.value,
    ukuran,
  })

  const opsi: OpsiLabel = { jenisKode: nilaiRadio('jenis-kode') as JenisKode, logo, cacheQr }
  const labels = await Promise.all(
    rencana.labels.map((l) =>
      l.jenis === 'barang' ? buatLabelBarang(l.data, opsi) : buatLabelRak(l.data, opsi),
    ),
  )
  if (nomor !== nomorRender) return

  areaCetak.replaceChildren(...susunHalaman(labels, UKURAN[ukuran]))
  pesanKosong.hidden = labels.length > 0
  if (labels.length === 0) areaCetak.append(pesanKosong)

  const jenis = mode === 'barang' ? 'barang' : 'lokasi'
  const jumlahSumber = mode === 'barang' ? rencana.jumlahBarang : rencana.jumlahLabel
  ringkasan.textContent =
    labels.length === 0
      ? 'Belum ada label untuk dicetak.'
      : `${jumlahSumber} ${jenis} · ${rencana.jumlahLabel} label · ${rencana.jumlahHalaman} halaman A4 ` +
        `(${rencana.perHalaman} label/halaman)`
  tombolCetak.disabled = labels.length === 0

  daftarMasalah.replaceChildren(
    ...rencana.masalah.map((m) => {
      const li = document.createElement('li')
      li.className = m.tingkat
      const asal = m.sumber === 'lokasi' ? 'Lokasi baris' : 'Baris'
      li.textContent = `${asal} ${m.baris}: ${m.pesan}${m.tingkat === 'error' ? ' (tidak dicetak)' : ''}`
      return li
    }),
  )
  bagianMasalah.hidden = rencana.masalah.length === 0
}

let jeda: number | undefined
const renderNanti = () => {
  clearTimeout(jeda)
  jeda = window.setTimeout(render, 250)
}

inputBarang.addEventListener('input', renderNanti)
inputLokasi.addEventListener('input', renderNanti)
document.querySelectorAll('input[type="radio"]').forEach((r) => r.addEventListener('change', render))
pilihUkuran.addEventListener('change', render)

function isiData(barang: string, lokasi: string) {
  inputBarang.value = barang.trim()
  inputLokasi.value = lokasi.trim()
  if (lokasi) bagianLokasi.open = true
  render()
}
$('muat-contoh').addEventListener('click', () => isiData(contohBarang, contohLokasi))
$('muat-uji').addEventListener('click', () => isiData(ujiBarang, contohLokasi))
$('kosongkan').addEventListener('click', () => isiData('', ''))

inputLogo.addEventListener('change', () => {
  const file = inputLogo.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    logo = reader.result as string
    tombolHapusLogo.hidden = false
    render()
  }
  reader.readAsDataURL(file)
})
tombolHapusLogo.addEventListener('click', () => {
  logo = null
  inputLogo.value = ''
  tombolHapusLogo.hidden = true
  render()
})

tombolCetak.addEventListener('click', () => window.print())

render()
