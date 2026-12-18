import type { University } from './schema'

export type Q = { text: string; options: string[]; answer: number; why: string }

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const shuffle = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }
const pct = (x: number) => `${(x * 100).toFixed(x < 0.1 ? 1 : 0)}%`

/** Static knowledge about the process: general, long-standing facts, no school-specific dates. */
const PROCESS: Q[] = [
  { text: 'Which application round is binding (you must attend if admitted)?', options: ['Early Decision', 'Early Action', 'Regular Decision', 'Waitlist'], answer: 0, why: 'Early Decision is a binding commitment; Early Action is not.' },
  { text: 'What does “test-optional” mean?', options: ['You may choose whether to send scores', 'Scores are never read', 'Scores are required', 'Only ACT is accepted'], answer: 0, why: 'Test-optional: you decide. Test-blind schools do not consider scores at all.' },
  { text: 'What does “middle 50%” of SAT scores mean?', options: ['Scores of the middle half of admitted students', 'The average score', 'The minimum to be admitted', 'The top half of applicants'], answer: 0, why: 'A quarter scored below the range and a quarter above, so it is not a cut-off.' },
  { text: 'Which form do many private US schools use to award need-based aid to international students?', options: ['CSS Profile', 'FAFSA', 'SAT Score Report', 'Common App Fee Waiver'], answer: 0, why: 'FAFSA is for US citizens and eligible non-citizens. Always check each school’s international aid page.' },
  { text: 'Need-blind admission means…', options: ['Your finances are not considered in the admit decision', 'No aid is offered', 'Only grades are read', 'Essays are optional'], answer: 0, why: 'Many schools are need-blind for US applicants but not for international ones, so check.' },
  { text: 'When is a good time to start essay drafts?', options: ['Summer before grade 12', 'The night before the deadline', 'After you are admitted', 'Grade 9, then never touch them'], answer: 0, why: 'Drafting in summer leaves time for feedback and rewrites before fall deadlines.' },
  { text: 'Who should you ask for a recommendation letter?', options: ['Teachers who know your work well', 'Anyone famous', 'A relative', 'Only your counsellor'], answer: 0, why: 'Ask early, and give them a short note about what you are proud of.' },
  { text: 'What does “holistic review” mean?', options: ['Admissions considers your whole background, not just grades and scores', 'Only grades matter', 'Only essays matter', 'Everyone is accepted'], answer: 0, why: 'Schools read about your character, activities, context and growth along with academics. There is no single formula.' },
  { text: 'Which usually says more in an application?', options: ['A few activities you did with depth and care', 'A long list you joined once', 'Only the most famous clubs', 'Whatever your friends chose'], answer: 0, why: 'Sustained, genuine interest shows character better than a long list.' },
  { text: 'Where should you confirm an application deadline?', options: ['The official admissions website', 'A forum post', 'A friend', 'Last year’s PDF'], answer: 0, why: 'Dates change. The official page is always the source of truth.' },
]

function dataQuestions(us: University[]): Q[] {
  const out: Q[] = []
  const mk = (text: string, correct: string, wrong: string[], why: string) => {
    const options = shuffle([correct, ...wrong.slice(0, 3)])
    out.push({ text, options, answer: options.indexOf(correct), why })
  }
  for (let n = 0; n < 40 && us.length > 4; n++) {
    const u = pick(us)
    const kind = n % 5
    if (kind === 0 && u.state) {
      const states = [...new Set(us.map((x) => x.state))].filter((s) => s !== u.state)
      mk(`Which state is ${u.name} in?`, u.state, shuffle(states), `${u.name} is in ${u.city}, ${u.state}.`)
    } else if (kind === 1) {
      const v = pick(us)
      if (u.id !== v.id && u.admissionRate != null && v.admissionRate != null && u.admissionRate !== v.admissionRate) {
        const lo = u.admissionRate < v.admissionRate ? u : v, hi = lo === u ? v : u
        mk('Which school has the lower admission rate?', lo.name, [hi.name], `${lo.name}: ${pct(lo.admissionRate!)}. ${hi.name}: ${pct(hi.admissionRate!)}.`)
      }
    } else if (kind === 2) {
      mk(`Is ${u.name} public or private?`, u.control === 'public' ? 'Public' : 'Private', [u.control === 'public' ? 'Private' : 'Public'], `${u.name} is ${u.control === 'public' ? 'a public' : 'a private non-profit'} university.`)
    } else if (kind === 3) {
      const v = pick(us)
      if (u.id !== v.id && u.size != null && v.size != null && u.size !== v.size) {
        const big = u.size > v.size ? u : v, small = big === u ? v : u
        mk('Which school has more students?', big.name, [small.name], `${big.name}: ${big.size!.toLocaleString()}. ${small.name}: ${small.size!.toLocaleString()} (Scorecard enrollment).`)
      }
    } else if (kind === 4) {
      const v = pick(us)
      if (u.id !== v.id && u.gradRate != null && v.gradRate != null && u.gradRate !== v.gradRate) {
        const hi = u.gradRate > v.gradRate ? u : v, lo = hi === u ? v : u
        mk('Which school has the higher graduation rate?', hi.name, [lo.name], `${hi.name}: ${pct(hi.gradRate!)}. ${lo.name}: ${pct(lo.gradRate!)}.`)
      }
    }
  }
  return out
}

/** Builds a fresh round of questions: mix of process knowledge and facts computed from the app's own data. */
export function buildRound(us: University[], n = 10): Q[] {
  const seen = new Set<string>()
  const pool = shuffle([...dataQuestions(us), ...shuffle(PROCESS).slice(0, 4)]).filter((q) => (seen.has(q.text + q.options.join()) ? false : (seen.add(q.text + q.options.join()), true)))
  return pool.slice(0, n).map((q) => {
    const ans = q.options[q.answer], options = shuffle(q.options)
    return { ...q, options, answer: options.indexOf(ans) }
  })
}
