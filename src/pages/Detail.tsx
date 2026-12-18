import { Link, useParams } from 'react-router-dom'
import { WhyThisSchool } from '../components-why'
import { useState } from 'react'
import { useApp } from '../App'
import { Sprite } from '../pixel'
import { intlTuition } from '../lib'
import { familyOf } from '../taxonomy'
import { admitRate, Bar, LineChart, yield_ } from '../components'

const pct = (n: number | null) => (n == null ? '—' : `${(n * 100).toFixed(0)}%`)
const usd = (n: number | null) => (n == null ? '—' : `$${n.toLocaleString()}`)

const RANK_LINKS: [string, string][] = [
  ['U.S. News National', 'https://www.usnews.com/best-colleges/rankings/national-universities'],
  ['QS World', 'https://www.topuniversities.com/world-university-rankings'],
  ['Times Higher Education', 'https://www.timeshighereducation.com/world-university-rankings'],
  ['ARWU', 'https://www.shanghairanking.com/rankings/arwu/2025'], ['Niche', 'https://www.niche.com/colleges/search/best-colleges/'],
]
const FIELD_LINKS: [string, string][] = [
  ['U.S. News undergrad programs', 'https://www.usnews.com/best-colleges/rankings/engineering-doctorate'],
  ['QS by subject', 'https://www.topuniversities.com/subject-rankings'],
  ['THE by subject', 'https://www.timeshighereducation.com/world-university-rankings/by-subject'],
  ['ShanghaiRanking subjects', 'https://www.shanghairanking.com/rankings/gras/2025'],
]

const STAT_HELP: Record<string, string> = {
  'Undergrad size': 'Number of undergraduate students enrolled.',
  'Admission rate': 'Share of applicants admitted (College Scorecard, latest year).',
  'SAT Math mid-50%': '25th to 75th percentile of enrolled students on SAT Math.',
  'SAT EBRW mid-50%': '25th to 75th percentile on SAT Evidence-Based Reading & Writing.',
  'ACT mid-50%': '25th to 75th percentile of enrolled students on the ACT composite.',
  'Graduation rate (6yr)': 'Share of first-time students who finish a bachelor\'s within 6 years.',
  'Tuition for you (non-resident)': 'Sticker tuition and fees at the out-of-state rate; excludes housing and aid.',
  'Tuition if state resident': 'In-state rate, for reference only; it does not apply to you.',
}

export default function Detail() {
  const { universities, deadlines, rankings, schools, profiles, history, majors, list, toggleList, compare, toggleCompare } = useApp()
  const [allMajors, setAllMajors] = useState(false)
  const [byField, setByField] = useState(false)
  const id = Number(useParams().id)
  const u = universities.find((x) => x.id === id)
  if (!u) return <p>University not found. <Link className="text-blue-700" to="/">Back</Link></p>
  const pf = profiles.find((x) => x.id === id), hist = history[String(id)] ?? [], mj = majors[String(id)] ?? []
  const link = (href: string | undefined, text: string) => href && <a className="text-blue-700 mr-3" href={href} target="_blank" rel="noreferrer">{text} ↗</a>
  const dl = deadlines.find((x) => x.id === id), rk = rankings.find((x) => x.id === id), sc = schools.find((x) => x.id === id)
  const stat = (k: string, v: string) => <div className="bg-white rounded shadow p-3"><div className="text-xs text-slate-500" title={STAT_HELP[k]}>{k}</div><div className="font-semibold">{v}</div></div>
  return (
    <div className="space-y-6">
      <div>
        <Link to="/" className="text-sm text-blue-700">← Browse</Link>
        <h1 className="text-2xl font-bold flex items-center gap-3"><Sprite name={u.group === 'ivy' ? 'book' : 'diamond'} size={36} className="bob" />{u.name}</h1>
        <p className="text-slate-600">{u.city}, {u.state} · {u.control === 'public' ? 'Public' : 'Private nonprofit'}
          {u.url && <> · <a className="text-blue-700" href={/^https?:/.test(u.url) ? u.url : `https://${u.url}`} target="_blank" rel="noreferrer">Website</a></>}</p>
        <div className="mt-2 space-x-2 text-sm">
          <button className="border rounded px-2 bg-white" onClick={() => toggleList(id)}>{list.includes(id) ? '♥ In my list' : '♡ Add to list'}</button>
          <button className="border rounded px-2 bg-white" onClick={() => toggleCompare(id)}>{compare.includes(id) ? '✓ In compare' : '+ Compare'}</button>
        </div>
        <p className="mt-2 text-sm">
          {link(u.url ? (/^https?:/.test(u.url) ? u.url : `https://${u.url}`) : undefined, 'Website')}
          {link(pf?.urls.admissions, 'Admissions')}{link(pf?.urls.apply, 'How to apply')}
          {link(pf?.urls.financialAid, 'Financial aid')}{link(pf?.urls.academics, 'Academics')}
        </p>
      </div>
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stat('Undergrad size', u.size?.toLocaleString() ?? '—')}{stat('Admission rate', pct(u.admissionRate))}
        {stat('SAT Math mid-50%', u.satMath25 != null ? `${u.satMath25}–${u.satMath75}` : '—')}
        {stat('SAT EBRW mid-50%', u.satEbrw25 != null ? `${u.satEbrw25}–${u.satEbrw75}` : '—')}
        {stat('ACT mid-50%', u.act25 != null ? `${u.act25}–${u.act75}` : '—')}{stat('Graduation rate (6yr)', pct(u.gradRate))}
        {stat('Tuition for you (non-resident)', usd(intlTuition(u)))}{stat('Tuition if state resident', usd(u.tuitionIn))}
      </section>
      <WhyThisSchool u={u} all={universities} majors={mj} profile={pf} ranking={rk} schools={schools.find((x) => x.id === id)} />
      {pf && (pf.application.fee != null || pf.application.requirementsNote) && (
        <section><h2>Application info</h2>
          <div className="bg-white p-3 text-sm space-y-1">
            {pf.application.fee != null && <p>Application fee: ${pf.application.fee}{pf.application.feeWaiverNote && ` — ${pf.application.feeWaiverNote}`}</p>}
            {pf.application.interview && <p>Interview: {pf.application.interview}</p>}
            {pf.application.financialAidForms.length > 0 && <p>Financial aid forms: {pf.application.financialAidForms.filter((x) => !/fafsa|dream/i.test(x)).join(', ') || 'see school'} <span className="text-slate-500">(FAFSA / state aid are for US citizens and permanent residents, not you)</span></p>}
            {pf.application.requirementsNote && <p>Requirements: {pf.application.requirementsNote}</p>}
            {pf.application.internationalNote && <p className="bg-yellow-100 border-2 border-yellow-700 p-2"><b>For you (Canadian citizen applying from outside the US):</b> {pf.application.internationalNote} Canadian transcripts: submit your provincial school transcript and any AP/IB results. Applicants from Quebec or whose schooling was not in English may need an English test.</p>}
            {pf.classProfile && <p>Class profile {pf.classProfile.year}: {[pf.classProfile.applicants && `${pf.classProfile.applicants.toLocaleString()} applied`, pf.classProfile.admitted && `${pf.classProfile.admitted.toLocaleString()} admitted`, pf.classProfile.enrolled && `${pf.classProfile.enrolled.toLocaleString()} enrolled`].filter(Boolean).join(' · ')} (<a className="text-blue-700" href={pf.classProfile.source} target="_blank" rel="noreferrer">source</a>)</p>}
            <p className="text-slate-500">Verified {pf.lastVerified} from official pages. Confirm on the school's site before applying.</p>
          </div>
        </section>)}
      {hist.length > 0 && (
        <section><h2>Historic admissions (first-year, IPEDS)</h2>
          <div className="grid md:grid-cols-3 gap-3 mb-3">
            <LineChart label="Applicants" fmt={(y) => y.toLocaleString()} points={hist.filter((r) => r.applicants != null).map((r) => ({ x: r.year, y: r.applicants! }))} />
            <LineChart label="Admission rate" fmt={(y) => `${(y * 100).toFixed(1)}%`} points={hist.flatMap((r) => { const a = admitRate(r); return a == null ? [] : [{ x: r.year, y: a }] })} />
            <LineChart label="Yield (enrolled / admitted)" fmt={(y) => `${(y * 100).toFixed(0)}%`} points={hist.flatMap((r) => { const a = yield_(r); return a == null ? [] : [{ x: r.year, y: a }] })} />
          </div>
          <div className="bg-white overflow-x-auto"><table className="w-full text-sm"><thead className="text-left"><tr><th>Fall</th><th>Applied</th><th>Admitted</th><th>Enrolled</th><th>Admit %</th><th>SAT mid-50%</th><th>ACT mid-50%</th></tr></thead>
            <tbody>{[...hist].reverse().map((r) => <tr key={r.year} className="border-t"><td>{r.year}</td><td>{r.applicants?.toLocaleString() ?? '—'}</td><td>{r.admitted?.toLocaleString() ?? '—'}</td><td>{r.enrolled?.toLocaleString() ?? '—'}</td>
              <td>{admitRate(r) != null ? `${(admitRate(r)! * 100).toFixed(1)}%` : '—'}</td>
              <td>{r.satMath25 != null && r.satEbrw25 != null ? `${r.satMath25 + r.satEbrw25}–${r.satMath75! + r.satEbrw75!}` : '—'}</td>
              <td>{r.act25 != null ? `${r.act25}–${r.act75}` : '—'}</td></tr>)}</tbody></table></div>
          <p className="text-xs text-slate-500 mt-1">Source: NCES IPEDS Admissions survey. Counts cover all first-year applicants, not a single college or major.</p>
        </section>)}
      {mj.length > 0 && (
        <section><h2>Majors by bachelor's degrees awarded (latest year)</h2>
          <div className="bg-white p-3 text-sm">
            <label className="block mb-2"><input type="checkbox" checked={byField} onChange={(e) => setByField(e.target.checked)} /> Group by field of study</label>
            {byField ? Object.entries(mj.reduce<Record<string, typeof mj>>((g, m) => { (g[familyOf(m.cip)] ||= []).push(m); return g }, {})).map(([fam, rows]) => (
              <details key={fam} className="border-t py-1"><summary>{fam} — {rows.reduce((t, r) => t + r.awards, 0)} degrees</summary>
                <ul className="pl-4">{rows.map((m) => <li key={m.cip}>{m.title}: {m.awards}</li>)}</ul></details>))
              : <>
            <table className="w-full"><tbody>{(allMajors ? mj : mj.slice(0, 12)).map((m) => <tr key={m.cip} className="border-t"><td className="py-1">{m.title}</td><td className="w-20 text-right">{m.awards}</td><td className="pl-3"><Bar value={m.awards} max={mj[0].awards} /></td></tr>)}</tbody></table>
            {mj.length > 12 && <button className="mt-2" onClick={() => setAllMajors(!allMajors)}>{allMajors ? 'Show fewer' : `Show all ${mj.length}`}</button>}
            <p className="text-xs text-slate-500 mt-2">Source: College Scorecard / IPEDS completions. Degrees awarded per field is a proxy for how large each major is.</p></>}
          </div>
        </section>)}
      <section><h2>Application deadlines</h2>
        {dl ? (<div className="bg-white rounded shadow p-3 text-sm">
          <table className="w-full mb-2"><thead className="text-left"><tr><th>Round</th><th>Deadline</th><th>Decision</th><th>Note</th></tr></thead>
            <tbody>{dl.rounds.map((r, i) => <tr key={i} className="border-t"><td>{r.type}</td><td>{r.deadline}</td><td>{r.decision ?? '—'}</td><td>{r.note}</td></tr>)}</tbody></table>
          {dl.yearInferred && <p className="text-amber-700">⚠ The official page lists month/day only; years are inferred from the current cycle. Confirm on the school's site.</p>}
          <p>Cycle {dl.cycle} · Platform: {dl.platform.join(', ') || '—'} · Tests: {dl.testPolicy}</p>
          {dl.essays && <p>Essays: {dl.essays}</p>}{dl.recommendations && <p>Recommendations: {dl.recommendations}</p>}
          <p className="text-slate-500">Last verified {dl.lastVerified} · <a className="text-blue-700" href={dl.source} target="_blank" rel="noreferrer">source</a></p>
        </div>) : <p className="text-sm text-slate-600">No curated deadline data yet — check the school's admissions site. Contributions welcome!</p>}
      </section>
      <section><h2>Rankings</h2>
        <div className="bg-white p-3 text-sm space-y-2">
          {rk ? <ul className="list-disc pl-6">{rk.rankings.map((r, i) => <li key={i}>
            <a className="text-blue-700" href={r.url} target="_blank" rel="noreferrer">{r.source} {r.year}</a> — {r.category}{r.rank ? `: #${r.rank}` : ''}</li>)}</ul>
            : <p className="text-slate-600">No verified ranking in the app for this school (ARWU lists only its top 30 here). Use the lists below.</p>}
          <p className="text-slate-600">Rankings are the publishers' own opinions and weigh different things; use several. Overall world ranks (ARWU) are research-heavy and do not measure undergraduate teaching.</p>
          <p>Overall: {RANK_LINKS.map(([n, h]) => <span key={n}><a className="text-blue-700" href={h} target="_blank" rel="noreferrer">{n} ↗</a>{' · '}</span>)}</p>
          <p>By field of study: {FIELD_LINKS.map(([n, h]) => <span key={n}><a className="text-blue-700" href={h} target="_blank" rel="noreferrer">{n} ↗</a>{' · '}</span>)}</p>
        </div>
      </section>
      <section><h2>Schools, colleges & departments</h2>
        {sc ? <div className="space-y-3">{sc.colleges.map((c) => <div key={c.name} className="bg-white p-3 text-sm">
          <p className="font-bold">{c.url ? <a className="text-blue-700" href={c.url} target="_blank" rel="noreferrer">{c.name} ↗</a> : c.name}
            {c.entering != null && <span className="font-normal text-slate-600"> · ~{c.entering.toLocaleString()} first-years{c.enteringYear ? ` (${c.enteringYear})` : ''}</span>}</p>
          {c.description && <p className="my-1">{c.description} {c.descriptionSource && <a className="text-blue-700" href={c.descriptionSource} target="_blank" rel="noreferrer">official source ↗</a>}</p>}
          {c.note && <p className="text-slate-600">{c.note}</p>}
          {c.departments.length > 0 && <p><b>Departments:</b> {c.departments.join(', ')}</p>}
          {c.majors.length > 0 && <p><b>Majors:</b> {c.majors.join(', ')}</p>}</div>)}</div>
          : <p className="text-sm text-slate-600">No school/college data yet.</p>}
      </section>
    </div>
  )
}
