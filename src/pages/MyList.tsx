import { Link } from 'react-router-dom'
import { useApp } from '../App'
import { burst } from '../fx'
import { Sprite, XpBar } from '../pixel'
import { useLocal } from '../data'
import { GapMeter } from '../components'
import { buildEvents, classify, gap, TIER_LABEL, toIcs } from '../lib'
import { CadCosts } from '../extras'
import { growthBadges, type Entry } from '../growth'
import { BADGES, GRADES, QUESTS } from '../quests'

const badge = { reach: 'bg-red-100 text-red-800', target: 'bg-yellow-100 text-yellow-800', safety: 'bg-green-100 text-green-800', unknown: 'bg-slate-100 text-slate-600' }

export default function MyList() {
  const { universities, deadlines, list, toggleList } = useApp()
  const [sat, setSat] = useLocal<string>('sat', '')
  const [act, setAct] = useLocal<string>('act', '')
  const [done, setDone] = useLocal<string[]>('quests', [])
  const [dreams, setDreams] = useLocal<number[]>('dreams', [])
  const [growth] = useLocal<Entry[]>('growth', [])
  const [grade, setGrade] = useLocal<number>('grade', 11)
  const us = list.map((id) => universities.find((u) => u.id === id)!).filter(Boolean)
  const events = buildEvents(us, deadlines)
  const today = new Date().toISOString().slice(0, 10)
  const nowMs = Date.now()
  const daysTo = (d: string) => { const n = Math.ceil((new Date(d + 'T23:59:59').getTime() - nowMs) / 86400000); return n === 0 ? 'today!' : n === 1 ? 'tomorrow' : `in ${n} days` }
  const next = events.find((e) => e.date >= today && /deadline/.test(e.title))
  const dreamUs = dreams.map((id) => us.find((u) => u.id === id)).filter((u): u is NonNullable<typeof u> => !!u)
  const gb = growthBadges(growth)
  const ctx = { done: done.length, total: QUESTS.length, listSize: us.length, hasScore: !!(Number(sat) || Number(act)), dreams: dreamUs.length }
  const download = () => {
    const url = URL.createObjectURL(new Blob([toIcs(events)], { type: 'text/calendar' }))
    Object.assign(document.createElement('a'), { href: url, download: 'myuni-deadlines.ics' }).click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-semibold mb-2">Dream schools</h2>
        {!dreamUs.length ? <p className="text-sm bg-white p-3"><Sprite name="heart" size={18} className="bob" /> Pick up to 3 dream schools in your list below (☆ dream) and I will show how far your score is from each — one clear goal at a time.</p> :
          <div className="grid md:grid-cols-3 gap-3">{dreamUs.map((u) => <div key={u.id} className="bg-white p-3">
            <p className="font-bold mb-1"><Link className="text-blue-700" to={`/u/${u.id}`}>{u.name}</Link></p>
            <GapMeter g={gap(u, Number(sat) || null, Number(act) || null)} policy={deadlines.find((x) => x.id === u.id)?.testPolicy} /></div>)}</div>}
      </section>
      <section>
        <h2 className="font-semibold mb-2">My list</h2>
        <div className="flex flex-wrap gap-3 text-sm mb-3">
          <label>SAT total <input className="border rounded px-2 py-1 w-24 bg-white" inputMode="numeric" value={sat} onChange={(e) => setSat(e.target.value)} /></label>
          <label>ACT <input className="border rounded px-2 py-1 w-20 bg-white" inputMode="numeric" value={act} onChange={(e) => setAct(e.target.value)} /></label>
          <span className="text-slate-500">Used only for the dream / strong chance / backup label and the gap meter; stays in your browser.</span>
        </div>
        {!us.length ? <p className="text-sm">Empty. Star schools from <Link className="text-blue-700" to="/">Browse</Link>.</p> :
          <ul className="bg-white rounded shadow divide-y text-sm">{us.map((u) => {
            const t = classify(u, Number(sat) || null, Number(act) || null)
            return <li key={u.id} className="p-2 flex justify-between items-center">
              <span><Link className="text-blue-700" to={`/u/${u.id}`}>{u.name}</Link> <span className={`ml-2 px-2 rounded text-xs ${badge[t]}`}>{TIER_LABEL[t]}</span></span>
              <span className="space-x-2"><button title="Mark as a dream school (up to 3) to track the gap" onClick={() => setDreams(dreams.includes(u.id) ? dreams.filter((x) => x !== u.id) : dreams.length >= 3 ? dreams : [...dreams, u.id])}>{dreams.includes(u.id) ? '★ dream' : '☆ dream'}</button>
              <button className="text-slate-500" onClick={() => toggleList(u.id)}>remove</button></span></li>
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
        <h2 className="font-semibold mb-2">Quest map ({done.length}/{QUESTS.length})</h2>
        <XpBar value={done.length} max={QUESTS.length} />
        <div className="flex flex-wrap gap-2 my-2 text-sm items-center">Your grade:
          {GRADES.map((g) => <button key={g} className={grade === g ? 'font-bold underline' : ''} onClick={() => setGrade(g)}>Grade {g}</button>)}</div>
        {next && <p className="my-2 bg-white p-2 text-sm"><Sprite name="diamond" size={18} className="bob" /> <b>Next deadline:</b> {next.title} — {daysTo(next.date)} (<span className="font-mono">{next.date}</span>)</p>}
        <ul className="space-y-2">{GRADES.map((g) => ({ g, qs: QUESTS.filter((q) => q.grade === g) })).filter((x) => x.g >= grade || x.qs.some((q) => !done.includes(q.id))).map(({ g, qs }) =>
          <li key={g} className="bg-white p-3 text-sm"><p className="font-bold mb-1">{g === grade ? '▶ ' : ''}Grade {g} {qs.every((q) => done.includes(q.id)) && '✓ cleared'}</p>
            <ul className="space-y-1">{qs.map((q) => <li key={q.id}><label className="flex gap-2 items-start">
              <input type="checkbox" checked={done.includes(q.id)} onChange={() => { if (!done.includes(q.id)) burst(done.length + 1 === QUESTS.length ? 40 : 10); setDone(done.includes(q.id) ? done.filter((x) => x !== q.id) : [...done, q.id]) }} />
              <span><span className="text-slate-500">{q.when} · </span>{q.title}<span className="block text-xs text-slate-500">{q.tip}</span></span></label></li>)}</ul></li>)}</ul>
      </section>
      <CadCosts us={us} />
      <p><Link className="text-blue-700" to="/share">Open parent summary (printable) →</Link></p>
      <section>
        <h2 className="font-semibold mb-2">Badges</h2>
        <ul className="flex flex-wrap gap-2">{BADGES.map((b) => { const on = b.earned(ctx); return (
          <li key={b.id} title={b.how} className={`bg-white p-2 text-sm flex items-center gap-2 ${on ? '' : 'badge-locked'}`}>
            <Sprite name={b.icon} size={22} className={on ? 'bob' : ''} /> <span>{b.name}<span className="block text-xs text-slate-500">{on ? 'Unlocked!' : b.how}</span></span></li>) })}
          {gb.map((b) => <li key={b.id} title={b.how} className={`bg-white p-2 text-sm flex items-center gap-2 ${b.on ? '' : 'badge-locked'}`}><Sprite name="heart" size={22} className={b.on ? 'bob' : ''} /> <span>{b.name}<span className="block text-xs text-slate-500">{b.on ? 'Unlocked!' : b.how}</span></span></li>)}</ul>
      </section>
    </div>
  )
}
