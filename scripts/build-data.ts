// Validate curated YAML (data/curated/*.yaml) and compile to public/data/*.json.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { parse } from 'yaml'
import { z } from 'zod'
import { DeadlinesFile, ProfilesFile, RankingsFile, SchoolsFile, TopSchoolsFile, UniversitySchema } from '../src/schema'

const universities = existsSync('public/data/universities.json')
  ? z.array(UniversitySchema).parse(JSON.parse(readFileSync('public/data/universities.json', 'utf8')))
  : []
// Merge group + search aliases from top-schools.yaml into the generated universities file.
const top = new Map(TopSchoolsFile.parse(parse(readFileSync('data/curated/top-schools.yaml', 'utf8'))).map((t) => [t.id, t]))
for (const u of universities) {
  const t = top.get(u.id)
  if (t) { u.group = t.group; u.aliases = t.aliases }
}
if (universities.length) writeFileSync('public/data/universities.json', JSON.stringify(universities))
const known = new Set(universities.map((u) => u.id))

const files = [
  ['deadlines', DeadlinesFile], ['rankings', RankingsFile], ['schools', SchoolsFile], ['profiles', ProfilesFile],
] as const

let failed = false
for (const [name, schema] of files) {
  const path = `data/curated/${name}.yaml`
  const raw = existsSync(path) ? (parse(readFileSync(path, 'utf8')) ?? []) : []
  const res = schema.safeParse(raw)
  if (!res.success) {
    failed = true
    console.error(`✗ ${path}`)
    for (const i of res.error.issues) console.error(`  ${i.path.join('.')}: ${i.message}`)
    continue
  }
  const ids = new Set<number>()
  for (const e of res.data) {
    if (ids.has(e.id)) { failed = true; console.error(`✗ ${path}: duplicate id ${e.id}`) }
    ids.add(e.id)
    if (known.size && !known.has(e.id)) { failed = true; console.error(`✗ ${path}: unknown university id ${e.id}`) }
  }
  writeFileSync(`public/data/${name}.json`, JSON.stringify(res.data))
  console.log(`✓ ${name}: ${res.data.length} entries`)
}
if (failed) process.exit(1)
