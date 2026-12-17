// Bachelor's degrees awarded per field of study (CIP 4-digit), College Scorecard / IPEDS completions.
// Usage: SCORECARD_API_KEY=... npm run data:majors   Output: public/data/majors.json
import { readFileSync, writeFileSync } from 'node:fs'
import { parse } from 'yaml'
import { TopSchoolsFile, type MajorRow } from '../src/schema'

const key = process.env.SCORECARD_API_KEY ?? 'DEMO_KEY'
const top = TopSchoolsFile.parse(parse(readFileSync('data/curated/top-schools.yaml', 'utf8')))
const q = new URLSearchParams({
  api_key: key, per_page: '100', id: top.map((t) => t.id).join(','),
  fields: 'id,latest.programs.cip_4_digit.title,latest.programs.cip_4_digit.code,latest.programs.cip_4_digit.credential.level,latest.programs.cip_4_digit.counts.ipeds_awards1',
})
const res = await fetch(`https://api.data.gov/ed/collegescorecard/v1/schools.json?${q}`)
if (!res.ok) throw new Error(`Scorecard ${res.status}: ${await res.text()}`)
type Prog = { title: string; code: string; credential: { level: number }; counts: { ipeds_awards1: number | null } }
const body = (await res.json()) as { results: { id: number; 'latest.programs.cip_4_digit': Prog[] }[] }
const out: Record<number, MajorRow[]> = {}
for (const r of body.results) {
  const bach = (r['latest.programs.cip_4_digit'] ?? []).filter((p) => p.credential?.level === 3 && (p.counts?.ipeds_awards1 ?? 0) > 0)
  out[r.id] = bach.map((p): MajorRow => ({ cip: p.code, title: p.title.replace(/\.$/, ''), awards: p.counts.ipeds_awards1! }))
    .sort((a, b) => b.awards - a.awards)
}
writeFileSync('public/data/majors.json', JSON.stringify(out))
console.log(`wrote majors for ${Object.keys(out).length} schools`)
