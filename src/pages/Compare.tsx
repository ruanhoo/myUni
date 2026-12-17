import { Link } from 'react-router-dom'
import { useApp } from '../App'

const pct = (n: number | null) => (n == null ? '—' : `${(n * 100).toFixed(0)}%`)
const usd = (n: number | null) => (n == null ? '—' : `$${n.toLocaleString()}`)

export default function Compare() {
  const { universities, compare, toggleCompare } = useApp()
  const us = compare.map((id) => universities.find((u) => u.id === id)!).filter(Boolean)
  if (!us.length) return <p>Nothing to compare yet. Add up to 4 schools from <Link className="text-blue-700" to="/">Browse</Link>.</p>
  const rows: [string, (u: (typeof us)[number]) => string][] = [
    ['Location', (u) => `${u.city}, ${u.state}`], ['Type', (u) => u.control],
    ['Undergrad size', (u) => u.size?.toLocaleString() ?? '—'], ['Admission rate', (u) => pct(u.admissionRate)],
    ['SAT Math', (u) => (u.satMath25 != null ? `${u.satMath25}–${u.satMath75}` : '—')],
    ['SAT EBRW', (u) => (u.satEbrw25 != null ? `${u.satEbrw25}–${u.satEbrw75}` : '—')],
    ['ACT', (u) => (u.act25 != null ? `${u.act25}–${u.act75}` : '—')],
    ['Tuition (in-state)', (u) => usd(u.tuitionIn)], ['Tuition (out-of-state)', (u) => usd(u.tuitionOut)],
    ['Avg net price', (u) => usd(u.netPrice)], ['Graduation rate', (u) => pct(u.gradRate)],
  ]
  return (
    <div className="overflow-x-auto bg-white rounded shadow">
      <table className="w-full text-sm">
        <thead><tr><th></th>{us.map((u) => <th key={u.id} className="p-2 text-left">
          <Link className="text-blue-700" to={`/u/${u.id}`}>{u.name}</Link>
          <button className="ml-2 text-xs text-slate-500" onClick={() => toggleCompare(u.id)}>remove</button></th>)}</tr></thead>
        <tbody>{rows.map(([k, f]) => <tr key={k} className="border-t"><td className="p-2 font-medium">{k}</td>{us.map((u) => <td key={u.id}>{f(u)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}
