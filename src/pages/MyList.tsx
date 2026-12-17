import { Link } from 'react-router-dom'
import { useApp } from '../App'
import { burst } from '../fx'
import { Sprite, XpBar } from '../pixel'
import { useLocal } from '../data'
import { classify, toIcs } from '../lib'

const CHECKLIST = [
  'Build a school list (reach / target / safety)', 'Take SAT/ACT (or confirm test-optional policy); check if English test applies',
  'Request teacher recommendations', 'Ask counselor for transcript & school report',
  'Draft Common App personal essay', 'Write supplemental essays', 'Compile activities & honors list',
  'Submit applications before deadlines', 'File CSS Profile / school international aid form (FAFSA is not available to you); check need-blind vs need-aware',
  'Send official test scores / mid-year grades', 'Compare financial aid offers', 'Submit enrollment deposit by May 1',
]
const badge = { reach: 'bg-red-100 text-red-800', target: 'bg-yellow-100 text-yellow-800', safety: 'bg-green-100 text-green-800', unknown: 'bg-slate-100 text-slate-600' }

export default function MyList() {
  const { universities, deadlines, list, toggleList } = useApp()
  const [sat, setSat] = useLocal<string>('sat', '')
  const [act, setAct] = useLocal<string>('act', '')
  const [done, setDone] = useLocal<string[]>('checklist', [])
  const us = list.map((id) => universities.find((u) => u.id === id)!).filter(Boolean)
  const events = us.flatMap((u) => {
    const d = deadlines.find((x) => x.id === u.id)
    return (d?.rounds ?? []).flatMap((r) => [
      { uid: `${u.id}-${r.type}-dl`, date: r.deadline, title: `${u.name}: ${r.type} deadline`, description: d!.source },
      ...(r.decision ? [{ uid: `${u.id}-${r.type}-dec`, date: r.decision, title: `${u.name}: ${r.type} decision`, description: d!.source }] : []),
    ])
  }).sort((a, b) => a.date.localeCompare(b.date))
  const today = new Date().toISOString().slice(0, 10)
  const download = () => {
    const url = URL.createObjectURL(new Blob([toIcs(events)], { type: 'text/calendar' }))
    Object.assign(document.createElement('a'), { href: url, download: 'myuni-deadlines.ics' }).click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-semibold mb-2">My list</h2>
        <div className="flex gap-3 text-sm mb-3">
          <label>SAT total <input className="border rounded px-2 py-1 w-24 bg-white" inputMode="numeric" value={sat} onChange={(e) => setSat(e.target.value)} /></label>
          <label>ACT <input className="border rounded px-2 py-1 w-20 bg-white" inputMode="numeric" value={act} onChange={(e) => setAct(e.target.value)} /></label>
          <span className="text-slate-500">Used only for a rough reach/target/safety label; stays in your browser.</span>
        </div>
        {!us.length ? <p className="text-sm">Empty. Star schools from <Link className="text-blue-700" to="/">Browse</Link>.</p> :
          <ul className="bg-white rounded shadow divide-y text-sm">{us.map((u) => {
            const t = classify(u, Number(sat) || null, Number(act) || null)
            return <li key={u.id} className="p-2 flex justify-between items-center">
              <span><Link className="text-blue-700" to={`/u/${u.id}`}>{u.name}</Link> <span className={`ml-2 px-2 rounded text-xs ${badge[t]}`}>{t}</span></span>
              <button className="text-slate-500" onClick={() => toggleList(u.id)}>remove</button></li>
          })}</ul>}
      </section>
      <section>
        <div className="flex justify-between items-center mb-2"><h2 className="font-semibold">Timeline</h2>
          {events.length > 0 && <button className="border rounded px-2 py-1 text-sm bg-white" onClick={download}>Export .ics</button>}</div>
        {!events.length ? <p className="text-sm text-slate-600">No deadlines yet for your list (curated data covers a limited set of schools).</p> :
          <ul className="bg-white rounded shadow divide-y text-sm">{events.map((e) => <li key={e.uid} className={`p-2 flex gap-3 ${e.date < today ? 'text-slate-400' : ''}`}>
            <span className="w-24 font-mono">{e.date}</span><span>{e.title}</span></li>)}</ul>}
      </section>
      <section>
        <h2 className="font-semibold mb-2">Quest log ({done.length}/{CHECKLIST.length})</h2>
        <XpBar value={done.length} max={CHECKLIST.length} />
        {done.length === CHECKLIST.length && <p className="my-2"><Sprite name="star" size={20} className="bob" /> All quests complete — achievement unlocked: Application Master!</p>}
        <ul className="bg-white rounded shadow p-3 text-sm space-y-1">{CHECKLIST.map((c) => <li key={c}><label className="flex gap-2">
          <input type="checkbox" checked={done.includes(c)} onChange={() => { if (!done.includes(c)) burst(done.length + 1 === CHECKLIST.length ? 40 : 10); setDone(done.includes(c) ? done.filter((x) => x !== c) : [...done, c]) }} />{c}</label></li>)}</ul>
      </section>
    </div>
  )
}
