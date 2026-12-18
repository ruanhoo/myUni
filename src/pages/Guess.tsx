import { useMemo, useState } from 'react'
import { useApp } from '../App'
import { burst } from '../fx'
import { useLocal } from '../data'
import { clues } from '../facts'
import { Sprite } from '../pixel'

const ROUNDS = 5
const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }

/** Guess the school from clues; the fewer clues you use, the more points you earn. */
export default function Guess() {
  const { universities } = useApp()
  const [order, setOrder] = useState(() => shuffle(universities).slice(0, ROUNDS))
  const [round, setRound] = useState(0)
  const [shown, setShown] = useState(1)
  const [guess, setGuess] = useState('')
  const [result, setResult] = useState<'right' | 'wrong' | null>(null)
  const [points, setPoints] = useState(0)
  const [best, setBest] = useLocal<number>('guess-best', 0)
  const names = useMemo(() => [...universities].sort((a, b) => a.name.localeCompare(b.name)), [universities])
  const u = order[round]
  const cl = u ? clues(u) : []
  const done = round >= order.length

  const submit = () => {
    if (!guess) return
    if (Number(guess) === u.id) { setResult('right'); setPoints(points + Math.max(1, cl.length - shown + 1)); burst(16) } else setResult('wrong')
  }
  const next = () => {
    if (round + 1 >= order.length && points > best) { setBest(points); burst(40) }
    setRound(round + 1); setShown(1); setGuess(''); setResult(null)
  }
  const again = () => { setOrder(shuffle(universities).slice(0, ROUNDS)); setRound(0); setShown(1); setGuess(''); setResult(null); setPoints(0) }

  return (
    <div className="space-y-4 max-w-2xl">
      <p className="text-sm text-slate-600">Guess the school from clues. Fewer clues used means more points. Best score: {best}.</p>
      {!done ? <div className="bg-white p-4 space-y-3">
        <p className="font-semibold">Mystery school {round + 1}/{order.length} · {points} pts</p>
        <ul className="list-disc pl-6 text-sm space-y-1">{cl.slice(0, shown).map((c) => <li key={c}>{c}</li>)}</ul>
        {result == null ? <>
          <select className="border px-2 w-full" value={guess} onChange={(e) => setGuess(e.target.value)}>
            <option value="">Choose a school…</option>{names.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}</select>
          <div className="flex gap-2 flex-wrap">
            <button className="font-bold" onClick={submit} disabled={!guess}>Guess</button>
            {shown < cl.length && <button onClick={() => setShown(shown + 1)}>Another clue</button>}
            <button className="text-slate-500" onClick={() => setResult('wrong')}>Give up</button>
          </div></> : <>
          <p className="text-sm">{result === 'right' ? '✔ Correct!' : '✘ Not this time.'} It was <b>{u.name}</b> in {u.city}, {u.state}.</p>
          <button className="font-bold" onClick={next}>{round + 1 >= order.length ? 'See score' : 'Next →'}</button></>}
      </div> : <div className="bg-white p-4 text-center space-y-3">
        <Sprite name="chest" size={48} className="bob" />
        <p className="text-lg font-bold">You scored {points} points</p>
        <button className="font-bold" onClick={again}>Play again</button>
      </div>}
    </div>
  )
}
