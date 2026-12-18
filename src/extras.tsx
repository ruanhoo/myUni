import { useMemo, useState } from 'react'
import { useLocal } from './data'
import { computeFacts } from './facts'
import { intlTuition, toCad } from './lib'
import { Sprite } from './pixel'
import type { Entry } from './growth'
import type { University } from './schema'

/** "Did you know?" card that flips through facts computed from the data. */
export function FactCard({ us }: { us: University[] }) {
  const facts = useMemo(() => computeFacts(us), [us])
  const [i, setI] = useState(() => Math.floor(Math.random() * Math.max(1, facts.length)))
  if (!facts.length) return null
  return (
    <div className="bg-white p-3 text-sm mb-4 flex items-center gap-3">
      <Sprite name="star" size={22} className="bob" />
      <p className="flex-1"><b>Did you know?</b> {facts[i % facts.length]}</p>
      <button onClick={() => setI(i + 1)} aria-label="Next fact">Next ↻</button>
    </div>
  )
}

/** Tuition in CAD using an exchange rate the student enters, so no rate goes stale in the code. */
export function CadCosts({ us }: { us: University[] }) {
  const [rate, setRate] = useLocal<string>('cad-rate', '')
  const r = Number(rate) || 0
  return (
    <section>
      <h2 className="font-semibold mb-2">Tuition in CAD</h2>
      <div className="bg-white p-3 text-sm space-y-2">
        <label className="flex flex-wrap items-center gap-2">CAD per 1 USD:
          <input className="border px-2 w-28" type="number" step="0.01" min="0" placeholder="e.g. 1.40" value={rate} onChange={(e) => setRate(e.target.value)} />
        </label>
        <p className="text-slate-600">Enter today's rate from your bank. Tuition only (non-resident, before aid): housing, food, fees, flights and health insurance are extra, so check each school's cost-of-attendance page.</p>
        {!r ? <p>Enter a rate to see the numbers.</p> : !us.length ? <p>Add schools to your list first.</p> :
          <table className="w-full"><thead className="text-left"><tr><th>School</th><th>USD / yr</th><th>CAD / yr</th><th>CAD × 4 yrs</th></tr></thead>
            <tbody>{us.map((u) => { const t = intlTuition(u), c = toCad(t, r)
              return <tr key={u.id} className="border-t"><td>{u.name}</td><td>{t != null ? `$${t.toLocaleString()}` : '—'}</td>
                <td>{c != null ? `C$${c.toLocaleString()}` : '—'}</td><td>{c != null ? `C$${(c * 4).toLocaleString()}` : '—'}</td></tr> })}</tbody></table>}
      </div>
    </section>
  )
}

const PROMPTS = [
  (t: string) => `Describe a moment during "${t}" when something went wrong. What did you do next?`,
  (t: string) => `What would you tell a younger student who is about to start "${t}"?`,
  (t: string) => `What did "${t}" change about how you see yourself or others?`,
  (t: string) => `Who did you meet through "${t}", and what did they teach you?`,
]

/** Turns journal entries into essay brainstorming prompts. */
export function StoryPrompts({ es }: { es: Entry[] }) {
  const [n, setN] = useState(0)
  if (!es.length) return null
  const picks = [0, 1, 2].map((k) => es[(n + k) % es.length]).filter((e, i, a) => a.indexOf(e) === i)
  return (
    <section>
      <h2 className="font-semibold mb-2">Story starters</h2>
      <div className="bg-white p-3 text-sm space-y-2">
        <p className="text-slate-600">Questions to think about from your own journal. Write freely; essays are about you, not about impressing anyone.</p>
        <ul className="list-disc pl-6 space-y-1">{picks.map((e, i) => <li key={e.id}>{PROMPTS[(n + i) % PROMPTS.length](e.title)}</li>)}</ul>
        <button onClick={() => setN(n + 1)}>New prompts ↻</button>
      </div>
    </section>
  )
}
