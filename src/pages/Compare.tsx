import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App'
import { useLocal } from '../data'
import { intlTuition } from '../lib'
import { CATEGORY_CIP, categorizeCollege, CIP_FAMILY, COLLEGE_CATEGORIES, type CollegeCategory } from '../taxonomy'

const pct = (n: number | null) => (n == null ? '—' : `${(n * 100).toFixed(0)}%`)
const usd = (n: number | null) => (n == null ? '—' : `$${n.toLocaleString()}`)

const HELP: Record<string, string> = {
  'Admission rate': 'Share of applicants admitted (College Scorecard, latest year).',
  'SAT Math': 'Math section, 25th to 75th percentile of enrolled students.',
  'SAT EBRW': 'Evidence-Based Reading & Writing section, 25th to 75th percentile.',
  ACT: 'ACT composite, 25th to 75th percentile of enrolled students.',
  'Tuition for you (non-resident)': 'Sticker tuition and fees at the out-of-state rate; excludes housing and aid.',
  'Graduation rate': 'Share of first-time students who finish a bachelor\'s within 6 years.',
  'Undergrad size': 'Number of undergraduate students enrolled.',
}

function Universities() {
  const { universities, compare, toggleCompare } = useApp()
  const us = compare.map((id) => universities.find((u) => u.id === id)!).filter(Boolean)
  if (!us.length) return <p>Nothing to compare yet. Add up to 4 schools from <Link className="text-blue-700" to="/">Browse</Link>.</p>
  const rows: [string, (u: (typeof us)[number]) => string][] = [
    ['Location', (u) => `${u.city}, ${u.state}`], ['Type', (u) => u.control],
    ['Undergrad size', (u) => u.size?.toLocaleString() ?? '—'], ['Admission rate', (u) => pct(u.admissionRate)],
    ['SAT Math', (u) => (u.satMath25 != null ? `${u.satMath25}–${u.satMath75}` : '—')],
    ['SAT EBRW', (u) => (u.satEbrw25 != null ? `${u.satEbrw25}–${u.satEbrw75}` : '—')],
    ['ACT', (u) => (u.act25 != null ? `${u.act25}–${u.act75}` : '—')],
    ['Tuition for you (non-resident)', (u) => usd(intlTuition(u))], ['Graduation rate', (u) => pct(u.gradRate)],
  ]
  return (
    <div className="overflow-x-auto bg-white rounded shadow">
      <table className="w-full text-sm">
        <thead><tr><th></th>{us.map((u) => <th key={u.id} className="p-2 text-left">
          <Link className="text-blue-700" to={`/u/${u.id}`}>{u.name}</Link>
          <button className="ml-2 text-xs text-slate-500" onClick={() => toggleCompare(u.id)}>remove</button></th>)}</tr></thead>
        <tbody>{rows.map(([k, f]) => <tr key={k} className="border-t"><td className="p-2 font-medium" title={HELP[k]}>{k}</td>{us.map((u) => <td key={u.id}>{f(u)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

const TABS = [['uni', 'Universities'], ['major', 'By major'], ['school', 'By school / college']] as const

export default function Compare() {
  const [tab, setTab] = useLocal<(typeof TABS)[number][0]>('compare-tab', 'uni')
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{TABS.map(([k, label]) =>
        <button key={k} className={tab === k ? 'font-bold underline' : ''} onClick={() => setTab(k)}>{label}</button>)}</div>
      {tab === 'uni' ? <Universities /> : tab === 'major' ? <ByMajor /> : <BySchool />}
    </div>
  )
}

/** Compare every university for one major (CIP4) or one field family (CIP2), using bachelor's degrees awarded. */
function ByMajor() {
  const { universities, majors } = useApp()
  const [sel, setSel] = useLocal('compare-major', 'family:11')
  const options = useMemo(() => {
    const m = new Map<string, string>()
    for (const rows of Object.values(majors)) for (const r of rows) m.set(r.cip, r.title)
    return [...m].sort((a, b) => a[1].localeCompare(b[1]))
  }, [majors])
  const rows = useMemo(() => universities.map((u) => {
    const all = majors[String(u.id)] ?? []
    const total = all.reduce((t, r) => t + r.awards, 0)
    const hit = all.filter((r) => (sel.startsWith('family:') ? r.cip.slice(0, 2) === sel.slice(7) : r.cip === sel))
    const n = hit.reduce((t, r) => t + r.awards, 0)
    return { u, n, share: total ? n / total : null }
  }).sort((a, b) => b.n - a.n), [universities, majors, sel])
  return (
    <div className="bg-white p-3 text-sm space-y-2">
      <label>Major or field:{' '}
        <select value={sel} onChange={(e) => setSel(e.target.value)}>
          <optgroup label="Fields (all majors in the family)">
            {Object.entries(CIP_FAMILY).map(([k, v]) => <option key={k} value={`family:${k}`}>{v}</option>)}</optgroup>
          <optgroup label="Specific majors">{options.map(([cip, t]) => <option key={cip} value={cip}>{t}</option>)}</optgroup>
        </select></label>
      <table className="w-full"><thead className="text-left"><tr><th>University</th><th title="Bachelor's degrees awarded in the chosen field in the latest year (IPEDS completions).">Bachelor's degrees</th><th title="That field's degrees as a share of all bachelor's degrees the school awards (among its top programs).">Share of school</th><th title="Whole-university admission rate; per-major rates are not published.">Admit rate</th></tr></thead>
        <tbody>{rows.map(({ u, n, share }) => <tr key={u.id} className="border-t">
          <td className="py-1"><Link className="text-blue-700" to={`/u/${u.id}`}>{u.name}</Link></td>
          <td>{n || '—'}</td><td>{share != null && n ? pct(share) : '—'}</td><td>{pct(u.admissionRate)}</td></tr>)}</tbody></table>
      <p className="text-xs text-slate-500">Source: College Scorecard / IPEDS degrees awarded (latest year, top programs per school). Degrees awarded is a proxy for program size; it is not admission data. Admit rate is for the whole university; per-major admit rates are not published.</p>
    </div>
  )
}

/** Compare the schools/colleges of the same kind (engineering, business, ...) across universities. */
function BySchool() {
  const { universities, schools, majors } = useApp()
  const [cat, setCat] = useLocal<CollegeCategory>('compare-school-type', 'Engineering')
  const rows = useMemo(() => universities.map((u) => {
    const entry = schools.find((s) => s.id === u.id)
    const hits = (entry?.colleges ?? []).filter((c) => ((c.category as CollegeCategory | undefined) ?? categorizeCollege(c.name)) === cat)
    const fam = CATEGORY_CIP[cat] ?? []
    const degrees = (majors[String(u.id)] ?? []).filter((r) => fam.includes(r.cip.slice(0, 2))).reduce((t, r) => t + r.awards, 0)
    return { u, hits, degrees, known: !!entry?.colleges.length }
  }).sort((a, b) => b.hits.length - a.hits.length || b.degrees - a.degrees), [universities, schools, majors, cat])
  const famNames = (CATEGORY_CIP[cat] ?? []).map((c) => CIP_FAMILY[c]).join(', ')
  return (
    <div className="bg-white p-3 text-sm space-y-2">
      <label>Type of school:{' '}
        <select value={cat} onChange={(e) => setCat(e.target.value as CollegeCategory)}>
          {COLLEGE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <table className="w-full"><thead className="text-left"><tr><th>University</th><th title="School or college whose name matches the chosen type.">Matching school / college</th><th title="Students entering that school in the latest year, when the school publishes it.">Entering</th><th title="Number of majors plus departments listed for the matching school(s).">Majors listed</th>{famNames && <th>{famNames} degrees</th>}</tr></thead>
        <tbody>{rows.map(({ u, hits, degrees, known }) => <tr key={u.id} className="border-t align-top">
          <td className="py-1"><Link className="text-blue-700" to={`/u/${u.id}`}>{u.name}</Link></td>
          <td>{hits.length ? hits.map((c) => <div key={c.name} className="mb-1">{c.url ? <a className="text-blue-700" href={c.url} target="_blank" rel="noreferrer">{c.name}</a> : c.name}{c.description && <div className="text-xs text-slate-600 max-w-md">{c.description}</div>}</div>)
            : <span className="text-slate-500">{known ? 'none listed' : 'no data yet'}</span>}</td>
          <td>{hits.map((c) => c.entering?.toLocaleString()).filter(Boolean).join(', ') || '—'}</td>
          <td>{hits.reduce((t, c) => t + c.majors.length + c.departments.length, 0) || '—'}</td>
          {famNames && <td>{degrees || '—'}</td>}</tr>)}</tbody></table>
      <p className="text-xs text-slate-500">Schools are grouped by name heuristics (override with `category` in data/curated/schools.yaml), so check the school's own page. Many universities (e.g. Harvard, Yale, Dartmouth) admit to one college, so they have no separate engineering or business school. Per-school admit rates are generally not published.</p>
    </div>
  )
}
