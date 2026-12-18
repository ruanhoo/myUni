import { familyShares, rankOf } from './insights'
import { Sprite } from './pixel'
import type { MajorRow, ProfileEntry, RankingEntry, SchoolsEntry, University } from './schema'

/** "Why this school": highlights computed only from data already shown elsewhere on the page. */
export function WhyThisSchool({ u, all, majors, profile, ranking, schools }: {
  u: University; all: University[]; majors: MajorRow[]; profile?: ProfileEntry; ranking?: RankingEntry; schools?: SchoolsEntry
}) {
  const items: string[] = []
  const fams = familyShares(majors).slice(0, 3)
  if (fams.length) items.push(`Most popular fields: ${fams.map((f) => `${f.family} (${(f.share * 100).toFixed(0)}%)`).join(', ')} of bachelor's degrees.`)
  const sel = rankOf(u, all, (x) => x.admissionRate, true)
  if (sel) items.push(`Selectivity: #${sel.rank} most selective of the ${sel.of} schools in this app.`)
  const grad = rankOf(u, all, (x) => x.gradRate)
  if (grad && u.gradRate != null) items.push(`${(u.gradRate * 100).toFixed(0)}% of students graduate within 6 years (#${grad.rank} of ${grad.of} here).`)
  const size = rankOf(u, all, (x) => x.size)
  if (size && u.size != null) items.push(`${u.size.toLocaleString()} undergraduates — ${size.rank <= Math.ceil(size.of / 3) ? 'one of the larger campuses here' : size.rank > Math.floor((size.of * 2) / 3) ? 'one of the smaller, more intimate campuses here' : 'a mid-sized campus here'}.`)
  const rk = ranking?.rankings.find((r) => r.rank)
  if (rk) items.push(`${rk.source} ${rk.year}: ranked #${rk.rank} (${rk.category}).`)
  const cp = profile?.classProfile
  if (cp?.admitted && cp.applicants) items.push(`Class of ${cp.year}: ${cp.admitted.toLocaleString()} admitted from ${cp.applicants.toLocaleString()} applicants.`)
  const n = schools?.colleges.length ?? 0
  if (n) items.push(`${n} undergraduate and graduate ${n === 1 ? 'school' : 'schools'} and colleges to explore below.`)
  if (!items.length) return null
  return (
    <section>
      <h2 className="flex items-center gap-2"><Sprite name="star" size={18} className="bob" /> Why this school?</h2>
      <ul className="bg-white p-3 text-sm space-y-1">{items.map((t) => <li key={t} className="flex gap-2"><Sprite name="diamond" size={14} />{t}</li>)}</ul>
      <p className="text-xs text-slate-500 mt-1">Built from the figures on this page (College Scorecard, IPEDS, official pages). Figures show what the school is like, not whether it is right for you.</p>
    </section>
  )
}
