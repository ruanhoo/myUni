import { useState } from 'react'
import { burst } from '../fx'
import { useLocal } from '../data'
import { Sprite, XpBar } from '../pixel'
import { StoryPrompts } from '../extras'
import { AREAS, areaStats, growthBadges, nudge, type AreaId, type Entry } from '../growth'

function Radar({ levels }: { levels: number[] }) {
  const R = 80, c = 100, n = levels.length
  const pt = (i: number, r: number) => `${c + r * Math.sin((2 * Math.PI * i) / n)},${c - r * Math.cos((2 * Math.PI * i) / n)}`
  return (
    <svg viewBox="0 0 200 200" className="w-56 h-56" role="img" aria-label="Growth balance chart">
      {[0.33, 0.66, 1].map((k) => <polygon key={k} points={levels.map((_, i) => pt(i, R * k)).join(' ')} fill="none" stroke="#b9bfc7" strokeWidth="1" />)}
      {levels.map((_, i) => <line key={i} x1={c} y1={c} x2={pt(i, R).split(',')[0]} y2={pt(i, R).split(',')[1]} stroke="#b9bfc7" />)}
      <polygon points={levels.map((l, i) => pt(i, Math.max(4, R * l))).join(' ')} fill="#5cb85c88" stroke="#3f9a45" strokeWidth="3" />
    </svg>
  )
}

export default function Growth() {
  const [es, setEs] = useLocal<Entry[]>('growth', [])
  const [area, setArea] = useState<AreaId>('academics')
  const [title, setTitle] = useState(''), [hours, setHours] = useState(''), [note, setNote] = useState('')
  const st = areaStats(es), badges = growthBadges(es), tip = nudge(es)
  const add = () => {
    if (!title.trim()) return
    const e: Entry = { id: String(Date.now()), area, title: title.trim(), hours: Math.max(0, Number(hours) || 0), note: note.trim(), date: new Date().toISOString().slice(0, 10) }
    setEs([e, ...es]); setTitle(''); setHours(''); setNote(''); burst(12)
  }
  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold flex items-center gap-2"><Sprite name="heart" size={22} className="bob" /> Growth tracker</h1>
      <p className="text-sm bg-white p-3">Admissions officers read applications <b>holistically</b>: grades and scores are only part of the picture. They also look at who you are, what you care about, how you treat others and what you do with your time. There is no formula and no checklist. <b>Depth beats breadth</b>, so pick things you truly enjoy and stick with them. Use this page to notice how you are growing, not to collect activities. It stays in your browser.</p>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white p-3 flex flex-col items-center">
          <Radar levels={st.map((s) => s.level)} />
          <ul className="text-sm w-full space-y-1">{AREAS.map((a, i) => <li key={a.id} className="flex items-center gap-2">
            <Sprite name={a.icon} size={16} /> <span className="flex-1">{a.name}</span>
            <span className="text-slate-500">{st[i].entries} · {st[i].hours}h</span></li>)}</ul>
        </div>
        <div className="bg-white p-3 space-y-2 text-sm">
          <p className="font-semibold">Log something you did or learned</p>
          <select className="border p-1 w-full" value={area} onChange={(e) => setArea(e.target.value as AreaId)}>{AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
          <input className="border p-1 w-full" placeholder="What did you do? (e.g. Robotics club captain)" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input className="border p-1 w-full" type="number" min="0" placeholder="Hours (optional)" value={hours} onChange={(e) => setHours(e.target.value)} />
          <textarea className="border p-1 w-full" rows={2} placeholder="What did you learn or feel proud of? (optional, great essay material)" value={note} onChange={(e) => setNote(e.target.value)} />
          <button className="font-bold" onClick={add}>+ Add entry</button>
          {tip && <p className="bg-yellow-50 p-2"><Sprite name="orb" size={14} className="spin" /> {tip.text}</p>}
        </div>
      </div>
      <section><h2 className="font-semibold mb-2">Badges</h2>
        <ul className="flex flex-wrap gap-2">{badges.map((b) => <li key={b.id} title={b.how} className={`bg-white p-2 text-sm flex items-center gap-2 ${b.on ? '' : 'badge-locked'}`}>
          <Sprite name="star" size={22} className={b.on ? 'bob' : ''} /><span>{b.name}<span className="block text-xs text-slate-500">{b.on ? 'Unlocked!' : b.how}</span></span></li>)}</ul>
        <div className="mt-2"><XpBar value={badges.filter((b) => b.on).length} max={badges.length} /></div>
      </section>
      <StoryPrompts es={es} />
      <section><h2 className="font-semibold mb-2">Your journal ({es.length})</h2>
        {!es.length ? <p className="text-sm text-slate-600">Nothing yet. Start with one thing you already do and enjoy.</p> :
          <ul className="space-y-2">{es.map((e) => <li key={e.id} className="bg-white p-2 text-sm">
            <p><b>{e.title}</b> <span className="text-slate-500">· {AREAS.find((a) => a.id === e.area)?.name}{e.hours ? ` · ${e.hours}h` : ''} · {e.date}</span>
              <button className="float-right text-slate-500" onClick={() => setEs(es.filter((x) => x.id !== e.id))}>remove</button></p>
            {e.note && <p className="text-slate-600">“{e.note}”</p>}</li>)}</ul>}
      </section>
    </div>
  )
}
