import { Link, useParams } from 'react-router-dom'
import { useApp } from '../App'

const pct = (n: number | null) => (n == null ? '—' : `${(n * 100).toFixed(0)}%`)
const usd = (n: number | null) => (n == null ? '—' : `$${n.toLocaleString()}`)

export default function Detail() {
  const { universities, deadlines, rankings, schools, list, toggleList, compare, toggleCompare } = useApp()
  const id = Number(useParams().id)
  const u = universities.find((x) => x.id === id)
  if (!u) return <p>University not found. <Link className="text-blue-700" to="/">Back</Link></p>
  const dl = deadlines.find((x) => x.id === id), rk = rankings.find((x) => x.id === id), sc = schools.find((x) => x.id === id)
  const stat = (k: string, v: string) => <div className="bg-white rounded shadow p-3"><div className="text-xs text-slate-500">{k}</div><div className="font-semibold">{v}</div></div>
  return (
    <div className="space-y-6">
      <div>
        <Link to="/" className="text-sm text-blue-700">← Browse</Link>
        <h1 className="text-2xl font-bold">{u.name}</h1>
        <p className="text-slate-600">{u.city}, {u.state} · {u.control === 'public' ? 'Public' : 'Private nonprofit'}
          {u.url && <> · <a className="text-blue-700" href={/^https?:/.test(u.url) ? u.url : `https://${u.url}`} target="_blank" rel="noreferrer">Website</a></>}</p>
        <div className="mt-2 space-x-2 text-sm">
          <button className="border rounded px-2 bg-white" onClick={() => toggleList(id)}>{list.includes(id) ? '★ In my list' : '☆ Add to list'}</button>
          <button className="border rounded px-2 bg-white" onClick={() => toggleCompare(id)}>{compare.includes(id) ? '✓ In compare' : '+ Compare'}</button>
        </div>
      </div>
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stat('Undergrad size', u.size?.toLocaleString() ?? '—')}{stat('Admission rate', pct(u.admissionRate))}
        {stat('SAT Math mid-50%', u.satMath25 != null ? `${u.satMath25}–${u.satMath75}` : '—')}
        {stat('SAT EBRW mid-50%', u.satEbrw25 != null ? `${u.satEbrw25}–${u.satEbrw75}` : '—')}
        {stat('ACT mid-50%', u.act25 != null ? `${u.act25}–${u.act75}` : '—')}{stat('Graduation rate (6yr)', pct(u.gradRate))}
        {stat('Tuition in/out-of-state', `${usd(u.tuitionIn)} / ${usd(u.tuitionOut)}`)}{stat('Avg net price', usd(u.netPrice))}
      </section>
      <section><h2 className="font-semibold mb-2">Application deadlines</h2>
        {dl ? (<div className="bg-white rounded shadow p-3 text-sm">
          <table className="w-full mb-2"><thead className="text-left"><tr><th>Round</th><th>Deadline</th><th>Decision</th><th>Note</th></tr></thead>
            <tbody>{dl.rounds.map((r, i) => <tr key={i} className="border-t"><td>{r.type}</td><td>{r.deadline}</td><td>{r.decision ?? '—'}</td><td>{r.note}</td></tr>)}</tbody></table>
          {dl.yearInferred && <p className="text-amber-700">⚠ The official page lists month/day only; years are inferred from the current cycle. Confirm on the school's site.</p>}
          <p>Cycle {dl.cycle} · Platform: {dl.platform.join(', ') || '—'} · Tests: {dl.testPolicy}</p>
          {dl.essays && <p>Essays: {dl.essays}</p>}{dl.recommendations && <p>Recommendations: {dl.recommendations}</p>}
          <p className="text-slate-500">Last verified {dl.lastVerified} · <a className="text-blue-700" href={dl.source} target="_blank" rel="noreferrer">source</a></p>
        </div>) : <p className="text-sm text-slate-600">No curated deadline data yet — check the school's admissions site. Contributions welcome!</p>}
      </section>
      <section><h2 className="font-semibold mb-2">Rankings</h2>
        {rk ? <ul className="bg-white rounded shadow p-3 text-sm list-disc pl-6">{rk.rankings.map((r, i) => <li key={i}>
          <a className="text-blue-700" href={r.url} target="_blank" rel="noreferrer">{r.source} {r.year}</a> — {r.category}{r.rank ? `: #${r.rank}` : ''}</li>)}</ul>
          : <p className="text-sm text-slate-600">No curated ranking yet. Browse published lists:{' '}
            <a className="text-blue-700" href="https://www.usnews.com/best-colleges/rankings/national-universities" target="_blank" rel="noreferrer">U.S. News</a>,{' '}
            <a className="text-blue-700" href="https://www.niche.com/colleges/search/best-colleges/" target="_blank" rel="noreferrer">Niche</a>. Contributions welcome!</p>}
      </section>
      <section><h2 className="font-semibold mb-2">Schools & majors</h2>
        {sc ? <ul className="bg-white rounded shadow p-3 text-sm space-y-1">{sc.colleges.map((c) => <li key={c.name}><b>{c.name}</b>{c.majors.length > 0 && `: ${c.majors.join(', ')}`}</li>)}</ul>
          : <p className="text-sm text-slate-600">No school/major data yet.</p>}
      </section>
    </div>
  )
}
