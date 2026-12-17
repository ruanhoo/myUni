// Fetch undergraduate-focused 4-year schools from the College Scorecard API.
// Usage: SCORECARD_API_KEY=... npm run data:fetch   (falls back to DEMO_KEY, heavily rate limited)
import { writeFileSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { TopSchoolsFile, UniversitySchema, type University } from '../src/schema'

const top = TopSchoolsFile.parse(parse(readFileSync('data/curated/top-schools.yaml', 'utf8')))
const groupOf = new Map(top.map((t) => [t.id, t.group]))

const key = process.env.SCORECARD_API_KEY ?? 'DEMO_KEY'
const P = 'latest.'
const fields = {
  id: 'id', name: 'school.name', city: 'school.city', state: 'school.state', own: 'school.ownership',
  url: 'school.school_url', size: `${P}student.size`,
  admissionRate: `${P}admissions.admission_rate.overall`,
  satMath25: `${P}admissions.sat_scores.25th_percentile.math`,
  satMath75: `${P}admissions.sat_scores.75th_percentile.math`,
  satEbrw25: `${P}admissions.sat_scores.25th_percentile.critical_reading`,
  satEbrw75: `${P}admissions.sat_scores.75th_percentile.critical_reading`,
  act25: `${P}admissions.act_scores.25th_percentile.cumulative`,
  act75: `${P}admissions.act_scores.75th_percentile.cumulative`,
  tuitionIn: `${P}cost.tuition.in_state`, tuitionOut: `${P}cost.tuition.out_of_state`,
  netPrice: `${P}cost.avg_net_price.overall`,
  gradRate: `${P}completion.completion_rate_4yr_150nt`,
  lat: 'location.lat', lon: 'location.lon',
}

async function page(n: number) {
  const q = new URLSearchParams({
    api_key: key, per_page: '100', page: String(n),
    id: top.map((t) => t.id).join(','), fields: Object.values(fields).join(','),
  })
  const res = await fetch(`https://api.data.gov/ed/collegescorecard/v1/schools.json?${q}`)
  if (!res.ok) throw new Error(`Scorecard ${res.status}: ${await res.text()}`)
  return res.json() as Promise<{ metadata: { total: number }; results: Record<string, unknown>[] }>
}

const out: University[] = []
for (let n = 0; ; n++) {
  const { metadata, results } = await page(n)
  for (const r of results) {
    const g = (k: keyof typeof fields) => (r[fields[k]] ?? null) as never
    out.push(UniversitySchema.parse({
      id: g('id'), group: groupOf.get(r[fields.id] as number), name: g('name'), city: g('city'), state: g('state'),
      control: r[fields.own] === 1 ? 'public' : 'private-nonprofit',
      url: g('url'), size: g('size'), admissionRate: g('admissionRate'),
      satMath25: g('satMath25'), satMath75: g('satMath75'), satEbrw25: g('satEbrw25'), satEbrw75: g('satEbrw75'),
      act25: g('act25'), act75: g('act75'), tuitionIn: g('tuitionIn'), tuitionOut: g('tuitionOut'),
      netPrice: g('netPrice'), gradRate: g('gradRate'), lat: g('lat'), lon: g('lon'),
    }))
  }
  console.log(`page ${n}: ${out.length}/${metadata.total}`)
  if (out.length >= metadata.total || results.length === 0) break
}
out.sort((a, b) => a.name.localeCompare(b.name))
writeFileSync('public/data/universities.json', JSON.stringify(out))
const missing = top.filter((t) => !out.some((o) => o.id === t.id))
if (missing.length) throw new Error(`Not returned by Scorecard: ${missing.map((m) => m.name)}`)
console.log(`wrote ${out.length} universities`)
