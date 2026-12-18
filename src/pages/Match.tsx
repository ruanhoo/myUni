import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../App'
import { burst } from '../fx'
import { Sprite, XpBar } from '../pixel'
import { MAJOR_QUIZ, scoreMajors, topSchoolsFor } from '../insights'

export default function Match() {
  const { universities, majors } = useApp()
  const [ans, setAns] = useState<number[]>([])
  const i = ans.length, done = i >= MAJOR_QUIZ.length
  const top = done ? scoreMajors(ans).slice(0, 3) : []
  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-lg font-semibold flex items-center gap-2"><Sprite name="pickaxe" size={22} className="bob" /> Find your major</h1>
      <p className="text-sm text-slate-600">Five quick questions about what you enjoy. This is a starting point for exploring, not a verdict, and you can change your mind many times.</p>
      {!done ? <div className="bg-white p-4 space-y-3">
        <XpBar value={i} max={MAJOR_QUIZ.length} />
        <p className="font-semibold">{i + 1}. {MAJOR_QUIZ[i].text}</p>
        <ul className="grid gap-2">{MAJOR_QUIZ[i].options.map((o, k) => <li key={o.label}>
          <button className="w-full text-left p-2 border-2" onClick={() => { const a = [...ans, k]; setAns(a); if (a.length === MAJOR_QUIZ.length) burst(30) }}>{o.label}</button></li>)}</ul>
        {i > 0 && <button className="text-sm text-slate-500" onClick={() => setAns(ans.slice(0, -1))}>← back</button>}
      </div> : <div className="space-y-3">
        <p className="font-semibold flex items-center gap-2"><Sprite name="chest" size={24} className="bob" /> Fields you might love</p>
        {top.map(({ family }, n) => { const ss = topSchoolsFor(family, universities, majors)
          return <div key={family} className="bg-white p-3 text-sm">
            <p className="font-bold">{n + 1}. {family}</p>
            {ss.length ? <><p className="text-slate-600">Schools where this field is the biggest share of bachelor's degrees (latest year, College Scorecard):</p>
              <ul className="list-disc pl-6">{ss.map(({ u, awards, share }) => <li key={u.id}><Link className="text-blue-700" to={`/u/${u.id}`}>{u.name}</Link> — {(share * 100).toFixed(0)}% of degrees ({awards.toLocaleString()})</li>)}</ul></>
              : <p className="text-slate-600">No degree data for this field among the schools here.</p>}
          </div> })}
        <p className="text-xs text-slate-500">A high share means the field is large at that school, not that it is better. Check each school's department page.</p>
        <button className="font-bold" onClick={() => setAns([])}>Try again</button>
      </div>}
    </div>
  )
}
