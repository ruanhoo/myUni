import { intlTuition } from './lib'
import type { University } from './schema'

const pct = (x: number) => `${(x * 100).toFixed(x < 0.1 ? 1 : 0)}%`

/** Fun facts computed from the app's own data, so they stay consistent with the tables. */
export function computeFacts(us: University[]): string[] {
  const out: string[] = []
  const by = (f: (u: University) => number | null, desc = false) =>
    us.filter((u) => f(u) != null).sort((a, b) => (desc ? -1 : 1) * ((f(a) as number) - (f(b) as number)))
  const low = by((u) => u.admissionRate)[0], high = by((u) => u.admissionRate, true)[0]
  if (low) out.push(`${low.name} has the lowest admission rate in this app: ${pct(low.admissionRate!)}.`)
  if (high) out.push(`${high.name} has the highest admission rate here at ${pct(high.admissionRate!)}, which is still very competitive.`)
  const big = by((u) => u.size, true)[0], small = by((u) => u.size)[0]
  if (big) out.push(`${big.name} is the largest campus here with ${big.size!.toLocaleString()} undergraduates.`)
  if (small) out.push(`${small.name} is the smallest, with ${small.size!.toLocaleString()} undergraduates.`)
  const grad = by((u) => u.gradRate, true)[0]
  if (grad) out.push(`${grad.name} has the highest 6-year graduation rate here: ${pct(grad.gradRate!)}.`)
  if (us.length) {
    out.push(`These ${us.length} schools are spread across ${new Set(us.map((u) => u.state)).size} states.`)
    const pub = us.filter((u) => u.control === 'public').length
    out.push(`${pub} of the ${us.length} schools are public; the rest are private non-profits.`)
  }
  const cheap = by((u) => intlTuition(u))[0], dear = by((u) => intlTuition(u), true)[0]
  if (cheap) out.push(`${cheap.name} lists the lowest non-resident tuition here: $${intlTuition(cheap)!.toLocaleString()} per year, before any aid.`)
  if (dear) out.push(`${dear.name} lists the highest tuition here: $${intlTuition(dear)!.toLocaleString()} per year, before any aid.`)
  return out
}

/** Progressive clues for "Guess the school". */
export function clues(u: University): string[] {
  return [
    `It is a ${u.control === 'public' ? 'public' : 'private non-profit'} university.`,
    u.size != null ? `It has about ${(Math.round(u.size / 100) * 100).toLocaleString()} undergraduates.` : null,
    u.admissionRate != null ? `Its admission rate is about ${pct(u.admissionRate)}.` : null,
    `It is in ${u.state}.`,
    u.gradRate != null ? `${pct(u.gradRate)} of students graduate within 6 years.` : null,
    `It is in or near ${u.city}.`,
  ].filter((x): x is string => !!x)
}
