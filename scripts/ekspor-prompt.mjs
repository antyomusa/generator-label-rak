// Mengambil prompt asli dari log Claude CLI di komputer ini ke docs/prompt-history.md.
// Jalankan dari folder project: node scripts/ekspor-prompt.mjs
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const KATA_KUNCI = process.argv[2] ?? 'label-rak'
const KELUARAN = 'docs/prompt-history.md'
const akar = process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), '.claude')

const bacaJsonl = (file) =>
  readFileSync(file, 'utf8').split('\n').flatMap((b) => {
    try { return b.trim() ? [JSON.parse(b)] : [] } catch { return [] }
  })

// Ambil teks yang diketik pengguna; hasil tool dan pesan otomatis dilewati.
function ambilPrompt(x) {
  if (x.type !== 'user' || x.isMeta || x.isSidechain || x.isCompactSummary) return null
  const isi = x.message?.content
  const teks = (typeof isi === 'string'
    ? isi
    : (isi ?? []).filter((c) => c.type === 'text').map((c) => c.text).join('\n'))
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '').trim()
  const perintah = teks.match(/<command-name>([\s\S]*?)<\/command-name>/)
  if (perintah) {
    const arg = teks.match(/<command-args>([\s\S]*?)<\/command-args>/)?.[1] ?? ''
    return `${perintah[1]} ${arg}`.trim()
  }
  if (!teks || /^<(local-command|task-notification|bash-std)/.test(teks)) return null
  return teks
}

const sesi = []
const folderProjects = join(akar, 'projects')
if (existsSync(folderProjects)) {
  for (const d of readdirSync(folderProjects, { withFileTypes: true })) {
    if (!d.isDirectory()) continue
    for (const f of readdirSync(join(folderProjects, d.name)).filter((n) => n.endsWith('.jsonl'))) {
      const file = join(folderProjects, d.name, f)
      if (!readFileSync(file, 'utf8').includes(KATA_KUNCI)) continue
      const prompts = bacaJsonl(file).flatMap((x) => {
        const teks = ambilPrompt(x)
        return teks ? [{ waktu: x.timestamp, teks }] : []
      })
      if (prompts.length) sesi.push({ id: f.replace('.jsonl', ''), prompts })
    }
  }
}

// Cadangan: history.jsonl menyimpan prompt saja, dikelompokkan per folder project.
const riwayat = join(akar, 'history.jsonl')
if (sesi.length === 0 && existsSync(riwayat)) {
  const prompts = bacaJsonl(riwayat)
    .filter((x) => x.display && /simple-pos|label-rak/.test(x.project ?? ''))
    .map((x) => ({ waktu: x.timestamp, teks: x.display }))
  if (prompts.length) sesi.push({ id: 'history.jsonl', prompts })
}

if (sesi.length === 0) {
  console.error(`Tidak ada sesi yang menyebut "${KATA_KUNCI}" di ${akar}`)
  process.exit(1)
}

const ms = (w) => new Date(w).getTime() || 0
const jam = (w) => ms(w)
  ? new Date(w).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' }) + ' WIB'
  : 'waktu tidak tercatat'
sesi.sort((a, b) => ms(a.prompts[0].waktu) - ms(b.prompts[0].waktu))

const md = ['# Prompt History', '', 'Prompt asli selama pengerjaan dengan Claude Code (CLI), diekspor dari log sesi.', '']
let total = 0
sesi.forEach((s, i) => {
  md.push(`## Sesi ${i + 1} (${s.id})`, '')
  s.prompts.forEach((p, j) => {
    total++
    md.push(`### ${i + 1}.${j + 1} · ${jam(p.waktu)}`, '', ...p.teks.split('\n').map((b) => `> ${b}`), '')
  })
})
mkdirSync('docs', { recursive: true })
writeFileSync(KELUARAN, md.join('\n'))
console.log(`${total} prompt dari ${sesi.length} sesi disimpan ke ${KELUARAN}`)
