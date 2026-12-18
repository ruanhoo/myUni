import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLocal } from '../data'
import { useApp } from '../App'
import { Mascot, Sprite } from '../pixel'
import { FactCard } from '../extras'
import { applyFilters, defaultFilters, intlTuition, sat75, type Filters } from '../lib'

const pct = (n: number | null) => (n == null ? '—' : `${Math.round(n * 100)}%`)
const usd = (n: number | null) => (n == null ? '—' : `$${n.toLocaleString()}`)
type Sort = 'name' | 'admit' | 'sat' | 'cost'

export default function Browse() {
  const { universities, deadlines, list, compare, toggleList, toggleCompare } = useApp()
  const [f, setF] = useLocal<Filters>('browse-filters', defaultFilters)
  const [sort, setSort] = useLocal<Sort>('browse-sort', 'name')
  const [limit, setLimit] = useState(50)
  const states = useMemo(() => [...new Set(universities.map((u) => u.state))].sort(), [universities])
  const hasDeadlines = useMemo(() => new Set(deadlines.map((d) => d.id)), [deadlines])
  const rows = useMemo(() => {
    const r = applyFilters(universities, f)
    const key: Record<Sort, (u: (typeof r)[number]) => number | string> = {
      name: (u) => u.name, admit: (u) => u.admissionRate ?? 2, sat: (u) => -(sat75(u) ?? 0), cost: (u) => intlTuition(u) ?? 1e9,
    }
    return [...r].sort((a, b) => (key[sort](a) < key[sort](b) ? -1 : key[sort](a) > key[sort](b) ? 1 : 0))
  }, [universities, f, sort])
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => { setF({ ...f, [k]: v }); setLimit(50) }
  const satMin = useMemo(() => Math.floor(Math.min(1500, ...universities.map((u) => sat75(u) ?? 1600)) / 10) * 10, [universities])
  const input = 'border rounded px-2 py-1 bg-white'
  return (
    <div>
      <Mascot />
      <FactCard us={universities} />
      <div className="grid gap-3 md:grid-cols-3 mb-4 text-sm">
        <input className={input} placeholder="Search name or city" value={f.q} onChange={(e) => set('q', e.target.value)} />
        <select className={input} value={f.group} onChange={(e) => set('group', e.target.value as Filters['group'])}>
          <option value="">Ivy League & peers</option><option value="ivy">Ivy League</option><option value="peer">Non-Ivy peers</option>
        </select>
        <select className={input} value={f.state} onChange={(e) => set('state', e.target.value)}>
          <option value="">All states</option>{states.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className={input} value={f.control} onChange={(e) => set('control', e.target.value as Filters['control'])}>
          <option value="">Public & private</option><option value="public">Public</option>
          <option value="private-nonprofit">Private nonprofit</option>
        </select>
        <label>Max admission rate: {f.maxAdmit === 100 ? 'any' : `${f.maxAdmit}%`}
          <input type="range" min={5} max={100} step={5} className="w-full" value={f.maxAdmit} onChange={(e) => set('maxAdmit', +e.target.value)} /></label>
        <label title="Show only schools whose 75th-percentile SAT total is at least this value. The slider spans the range of these schools.">Min SAT (75th pct): {f.minSat || 'any'}
          <input type="range" min={satMin} max={1600} step={10} className="w-full" value={f.minSat || satMin} onChange={(e) => set('minSat', +e.target.value <= satMin ? 0 : +e.target.value)} /></label>
        <label>Max tuition (non-resident): {f.maxCost >= 100000 ? 'any' : usd(f.maxCost)}
          <input type="range" min={5000} max={100000} step={5000} className="w-full" value={f.maxCost} onChange={(e) => set('maxCost', +e.target.value)} /></label>
      </div>
      <div className="flex justify-between items-center mb-2 text-sm">
        <span>{rows.length} universities</span>
        <label>Sort <select className={input} value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="name">Name</option><option value="admit">Admission rate</option>
          <option value="sat">SAT (high→low)</option><option value="cost">Tuition</option></select></label>
      </div>
      <ul className="sm:hidden space-y-3">{rows.slice(0, limit).map((u) => (
        <li key={u.id} className="bg-white p-3 text-sm">
          <p className="font-bold flex items-center gap-2"><Sprite name={u.group === 'ivy' ? 'book' : 'diamond'} size={18} title={u.group === 'ivy' ? 'Ivy League' : 'Peer school'} />
            <Link className="text-blue-700" to={`/u/${u.id}`}>{u.name}</Link></p>
          <p className="text-slate-500">{u.city}, {u.state}{hasDeadlines.has(u.id) ? ' · ✓ deadlines' : ''}</p>
          <dl className="grid grid-cols-3 gap-2 my-2">
            <div><dt className="text-slate-500">Admit</dt><dd className="font-bold">{pct(u.admissionRate)}</dd></div>
            <div><dt className="text-slate-500">SAT mid-50%</dt><dd className="font-bold">{u.satMath25 != null && u.satEbrw25 != null ? `${u.satMath25 + u.satEbrw25}–${sat75(u)}` : '—'}</dd></div>
            <div><dt className="text-slate-500">Tuition*</dt><dd className="font-bold">{usd(intlTuition(u))}</dd></div>
          </dl>
          <div className="flex gap-2">
            <button className="flex-1" onClick={() => toggleList(u.id)}>{list.includes(u.id) ? '♥' : '♡'} list</button>
            <button className="flex-1" onClick={() => toggleCompare(u.id)}>{compare.includes(u.id) ? '✓' : '+'} compare</button>
          </div>
        </li>))}
        <li className="text-xs text-slate-500">*Non-resident tuition before aid.</li>
      </ul>
      <div className="hidden sm:block overflow-x-auto bg-white rounded shadow">
        <table className="w-full text-sm">
          <thead className="text-left bg-slate-100"><tr>
            <th className="p-2" title="School name. Book icon = Ivy League, diamond = non-Ivy peer.">University</th><th title="State where the main campus is located.">State</th><th title="Admission rate: share of applicants admitted (College Scorecard, latest year). Lower means more selective.">Admit</th><th title="SAT total (Math + Evidence-Based Reading & Writing) from the 25th to the 75th percentile of enrolled students. Half of students score inside this range.">SAT mid-50%</th><th title="Sticker tuition and required fees you would pay as a non-resident: the out-of-state rate at public schools. Excludes housing, food and aid; international aid varies by school.">Tuition*</th><th title="A check mark means this school has curated application deadlines in the app.">Deadlines</th><th></th>
          </tr></thead>
          <tbody>{rows.slice(0, limit).map((u) => (
            <tr key={u.id} className="border-t">
              <td className="p-2"><Sprite name={u.group === 'ivy' ? 'book' : 'diamond'} size={16} className="nav-ic" title={u.group === 'ivy' ? 'Ivy League' : 'Peer school'} /> <Link className="text-blue-700 hover:underline" to={`/u/${u.id}`}>{u.name}</Link></td>
              <td>{u.state}</td><td>{pct(u.admissionRate)}</td>
              <td>{u.satMath25 != null && u.satEbrw25 != null ? `${u.satMath25 + u.satEbrw25}–${sat75(u)}` : '—'}</td>
              <td>{usd(intlTuition(u))}</td><td>{hasDeadlines.has(u.id) ? '✓' : ''}</td>
              <td className="whitespace-nowrap p-2 space-x-1">
                <button className="border rounded px-2" onClick={() => toggleList(u.id)}>{list.includes(u.id) ? '♥' : '♡'} list</button>
                <button className="border rounded px-2" onClick={() => toggleCompare(u.id)}>{compare.includes(u.id) ? '✓' : '+'} compare</button>
              </td>
            </tr>))}</tbody>
        </table>
      </div>
      {rows.length > limit && <button className="mt-3 border rounded px-3 py-1 bg-white" onClick={() => setLimit(limit + 50)}>Show more</button>}
    </div>
  )
}
