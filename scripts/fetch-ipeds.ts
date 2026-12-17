// Historic admissions (applicants/admitted/enrolled, SAT/ACT 25-75) from NCES IPEDS "ADM" survey files.
// Usage: npm run data:ipeds   (no API key needed). Output: public/data/history.json
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parse } from 'yaml'
import { TopSchoolsFile, type HistoryRow } from '../src/schema'

const top = TopSchoolsFile.parse(parse(readFileSync('data/curated/top-schools.yaml', 'utf8')))
const ids = new Set(top.map((t) => t.id))
// Untrusted downloads: keep them in a fresh temp dir, never run anything from it.
const dir = mkdtempSync(join(tmpdir(), 'ipeds-'))

function csv(text: string): Record<string, string>[] {
  const [head, ...rows] = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/)
  const cols = head.split(',').map((c) => c.replace(/"/g, '').trim())
  return rows.map((r) => Object.fromEntries(r.split(',').map((v, i) => [cols[i], v.replace(/"/g, '').trim()])))
}
const n = (v: string | undefined) => (v === undefined || v === '' || v === '.' || Number.isNaN(Number(v)) ? null : Number(v))

const history: Record<number, HistoryRow[]> = {}
for (let year = 2014; year <= new Date().getFullYear(); year++) {
  const zip = join(dir, `ADM${year}.zip`)
  const res = await fetch(`https://nces.ed.gov/ipeds/datacenter/data/ADM${year}.zip`)
  if (!res.ok) { console.log(`ADM${year}: not available (${res.status})`); continue }
  writeFileSync(zip, Buffer.from(await res.arrayBuffer()))
  const out = join(dir, String(year))
  execFileSync('unzip', ['-o', '-q', zip, '-d', out])
  const files = readdirSync(out).filter((f) => f.toLowerCase().endsWith('.csv'))
  const file = files.find((f) => f.toLowerCase().includes('_rv')) ?? files[0] // prefer revised file
  const base = files.find((f) => !f.toLowerCase().includes('_rv'))
  const rows = new Map(csv(readFileSync(join(out, base!), 'utf8')).map((r) => [Number(r.UNITID), r]))
  for (const r of csv(readFileSync(join(out, file), 'utf8'))) rows.set(Number(r.UNITID), r)
  for (const [id, r] of rows) {
    if (!ids.has(id)) continue
    ;(history[id] ??= []).push({
      year, applicants: n(r.APPLCN), admitted: n(r.ADMSSN), enrolled: n(r.ENRLT),
      satMath25: n(r.SATMT25), satMath75: n(r.SATMT75), satEbrw25: n(r.SATVR25), satEbrw75: n(r.SATVR75),
      act25: n(r.ACTCM25), act75: n(r.ACTCM75),
    })
  }
  console.log(`ADM${year}: ok`)
}
for (const rows of Object.values(history)) rows.sort((a, b) => a.year - b.year)
writeFileSync('public/data/history.json', JSON.stringify(history))
console.log(`wrote history for ${Object.keys(history).length} schools`)
