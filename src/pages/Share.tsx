import { useApp } from '../App'
import { useLocal } from '../data'
import { CadCosts } from '../extras'
import { areaStats, AREAS, type Entry } from '../growth'
import { buildEvents, classify, intlTuition, TIER_LABEL } from '../lib'
import { QUESTS } from '../quests'

/** A clean, printable summary a student can show or send to parents. */
export default function Share() {
  const { universities, deadlines, list } = useApp()
  const [sat] = useLocal<string>('sat', '')
  const [act] = useLocal<string>('act', '')
  const [dreams] = useLocal<number[]>('dreams', [])
  const [done] = useLocal<string[]>('quests', [])
  const [es] = useLocal<Entry[]>('growth', [])
  const us = list.map((id) => universities.find((u) => u.id === id)!).filter(Boolean)
  const today = new Date().toISOString().slice(0, 10)
  const events = buildEvents(us, deadlines).filter((e) => e.date >= today).slice(0, 12)
  const st = areaStats(es)
  return (
    <div className="space-y-5 share">
      <div className="flex justify-between items-center flex-wrap gap-2 no-print">
        <h1 className="font-semibold">Parent summary</h1>
        <button className="font-bold" onClick={() => window.print()}>Print / save as PDF</button>
      </div>
      <p className="text-sm text-slate-600">A snapshot of the plan so far. Always confirm deadlines and costs on each school's official website. Generated {today}.</p>
      <section><h2>Schools on the list ({us.length})</h2>
        {!us.length ? <p className="text-sm">No schools yet.</p> :
          <ul className="bg-white p-3 text-sm space-y-1">{us.map((u) => { const t = classify(u, Number(sat) || null, Number(act) || null)
            return <li key={u.id}>{dreams.includes(u.id) ? '★ ' : ''}<b>{u.name}</b> — {u.city}, {u.state} · {TIER_LABEL[t]} · tuition for international students: {intlTuition(u) != null ? `$${intlTuition(u)!.toLocaleString()}/yr` : 'see school'}</li> })}</ul>}
      </section>
      <section><h2>Upcoming deadlines</h2>
        {!events.length ? <p className="text-sm">No upcoming deadlines for these schools in the app yet.</p> :
          <ul className="bg-white p-3 text-sm space-y-1">{events.map((e) => <li key={e.uid}><span className="font-mono">{e.date}</span> {e.title}</li>)}</ul>}
      </section>
      <CadCosts us={us} />
      <section><h2>Preparation</h2>
        <p className="bg-white p-3 text-sm">{done.length} of {QUESTS.length} quests completed. Test score entered: {Number(sat) || Number(act) ? 'yes' : 'not yet'}.</p>
      </section>
      <section><h2>Growth beyond grades</h2>
        <ul className="bg-white p-3 text-sm space-y-1">{AREAS.map((a, i) => <li key={a.id}>{a.name}: {st[i].entries} {st[i].entries === 1 ? 'entry' : 'entries'}{st[i].hours ? `, ${st[i].hours} hours` : ''}</li>)}</ul>
        <p className="text-xs text-slate-500 mt-1">Schools read applications holistically. These are the student's own notes, not a score.</p>
      </section>
    </div>
  )
}
