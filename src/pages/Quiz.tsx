import { useState } from 'react'
import { useApp } from '../App'
import { burst } from '../fx'
import { useLocal } from '../data'
import { Sprite, XpBar } from '../pixel'
import { buildRound } from '../quiz'
import Guess from './Guess'

function QuizGame() {
  const { universities } = useApp()
  const [qs, setQs] = useState(() => buildRound(universities))
  const [i, setI] = useState(0)
  const [pickd, setPickd] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [best, setBest] = useLocal<number>('quiz-best', 0)
  const done = i >= qs.length
  const q = qs[i]

  const answer = (k: number) => {
    if (pickd != null) return
    setPickd(k)
    if (k === q.answer) { setScore(score + 1); burst(10) }
  }
  const next = () => {
    const last = i + 1 >= qs.length
    if (last && score > best) { setBest(score); burst(40) }
    setI(i + 1); setPickd(null)
  }
  const again = () => { setQs(buildRound(universities)); setI(0); setPickd(null); setScore(0) }

  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-lg font-semibold flex items-center gap-2"><Sprite name="orb" size={22} className="spin" /> Uni Quiz</h1>
      <p className="text-sm text-slate-600">10 questions about US universities and the application process. Questions about schools use the same data as the rest of the site. Best score: {best}/10.</p>
      {!done ? <div className="bg-white p-4 space-y-3">
        <XpBar value={i} max={qs.length} />
        <p className="font-semibold">{i + 1}. {q.text}</p>
        <ul className="grid gap-2">{q.options.map((o, k) => (
          <li key={o}><button disabled={pickd != null} onClick={() => answer(k)}
            className={`w-full text-left p-2 border-2 ${pickd == null ? '' : k === q.answer ? 'bg-green-100' : k === pickd ? 'bg-red-100' : 'opacity-60'}`}>{o}</button></li>))}</ul>
        {pickd != null && <><p className="text-sm">{pickd === q.answer ? '✔ Correct! ' : '✘ Not quite. '}{q.why}</p>
          <button onClick={next} className="font-bold">{i + 1 >= qs.length ? 'See score' : 'Next →'}</button></>}
      </div> : <div className="bg-white p-4 space-y-3 text-center">
        <Sprite name="chest" size={48} className="bob" />
        <p className="text-lg font-bold">You scored {score}/{qs.length}</p>
        <p className="text-sm">{score >= 8 ? 'Expert explorer! You know your universities.' : score >= 5 ? 'Nice work — keep exploring to level up.' : 'Good start! Browse a few schools and try again.'}</p>
        <button onClick={again} className="font-bold">Play again</button>
      </div>}
    </div>
  )
}

export default function Games() {
  const [mode, setMode] = useLocal<string>('games-mode', 'quiz')
  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <button className={mode === 'quiz' ? 'font-bold underline' : ''} onClick={() => setMode('quiz')}>Uni Quiz</button>
        <button className={mode === 'guess' ? 'font-bold underline' : ''} onClick={() => setMode('guess')}>Guess the school</button>
      </div>
      {mode === 'guess' ? <Guess /> : <QuizGame />}
    </div>
  )
}
