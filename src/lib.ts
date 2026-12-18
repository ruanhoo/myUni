import type { DeadlineEntry, University } from './schema'

export type Filters = {
  q: string; group: '' | University['group']; state: string; control: '' | University['control']
  maxAdmit: number; minSat: number; maxCost: number
}
export const defaultFilters: Filters = { q: '', group: '', state: '', control: '', maxAdmit: 100, minSat: 0, maxCost: 100000 }

export const sat75 = (u: University) => (u.satMath75 != null && u.satEbrw75 != null ? u.satMath75 + u.satEbrw75 : null)
export const sat25 = (u: University) => (u.satMath25 != null && u.satEbrw25 != null ? u.satMath25 + u.satEbrw25 : null)

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()

/** Match name, city, or any alias (e.g. "MIT", "UCLA", "Cal"). Short queries must match an alias exactly or start a word. */
export function matches(u: University, q: string): boolean {
  const hay = [u.name, u.city, ...u.aliases].map(norm)
  return hay.some((h) => (q.length <= 3 ? h === q || h.split(' ').some((w) => w.startsWith(q)) : h.includes(q)))
}

export function applyFilters(list: University[], f: Filters): University[] {
  const q = norm(f.q)
  return list.filter((u) => {
    if (q && !matches(u, q)) return false
    if (f.group && u.group !== f.group) return false
    if (f.state && u.state !== f.state) return false
    if (f.control && u.control !== f.control) return false
    if (f.maxAdmit < 100 && (u.admissionRate == null || u.admissionRate * 100 > f.maxAdmit)) return false
    if (f.minSat > 0 && (sat75(u) == null || sat75(u)! < f.minSat)) return false
    if (f.maxCost < 100000 && (intlTuition(u) == null || (intlTuition(u) as number) > f.maxCost)) return false
    return true
  })
}

export type Tier = 'reach' | 'target' | 'safety' | 'unknown'
/** Rough classification from SAT total (or ACT) vs. school's middle-50% range. Not advice. */
export function classify(u: University, sat: number | null, act: number | null): Tier {
  const selective = (u.admissionRate ?? 1) < 0.15
  let lo: number | null, hi: number | null, me: number | null, slack: number
  if (sat != null && sat25(u) != null && sat75(u) != null) { lo = sat25(u); hi = sat75(u); me = sat; slack = 20 }
  else if (act != null && u.act25 != null && u.act75 != null) { lo = u.act25; hi = u.act75; me = act; slack = 1 }
  else return 'unknown'
  if (me >= hi!) return selective ? 'target' : 'safety'
  if (me >= lo! - slack) return selective ? 'reach' : 'target'
  return 'reach'
}

const pad = (n: number) => String(n).padStart(2, '0')
const icsEscape = (s: string) => s.replace(/[\\;,]/g, (m) => '\\' + m).replace(/\n/g, '\\n')

/** All-day events; dates are YYYY-MM-DD. */
export function toIcs(events: { uid: string; date: string; title: string; description?: string }[]): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//myUni//EN', 'CALSCALE:GREGORIAN']
  for (const e of events) {
    const d = new Date(e.date + 'T00:00:00Z')
    const next = new Date(d.getTime() + 86400000)
    const fmt = (x: Date) => `${x.getUTCFullYear()}${pad(x.getUTCMonth() + 1)}${pad(x.getUTCDate())}`
    lines.push('BEGIN:VEVENT', `UID:${e.uid}@myuni`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${fmt(d)}`, `DTEND;VALUE=DATE:${fmt(next)}`,
      `SUMMARY:${icsEscape(e.title)}`, ...(e.description ? [`DESCRIPTION:${icsEscape(e.description)}`] : []),
      'END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n') + '\r\n'
}

/** Sticker tuition for an applicant with no US residency: out-of-state rate at publics, flat rate at privates. */
export const intlTuition = (u: { tuitionIn: number | null; tuitionOut: number | null }): number | null => u.tuitionOut ?? u.tuitionIn

export type Gap = { metric: 'SAT' | 'ACT'; you: number; lo: number; hi: number; toLo: number; toMid: number; status: 'above' | 'inside' | 'below' }
/** Where a student's score sits against a school's middle-50% range (SAT preferred, ACT fallback). */
export function gap(u: University, sat: number | null, act: number | null): Gap | null {
  const sLo = sat25(u), sHi = sat75(u)
  const pick = sat != null && sLo != null && sHi != null ? { metric: 'SAT' as const, you: sat, lo: sLo, hi: sHi }
    : act != null && u.act25 != null && u.act75 != null ? { metric: 'ACT' as const, you: act, lo: u.act25, hi: u.act75 } : null
  if (!pick) return null
  const mid = (pick.lo + pick.hi) / 2
  return { ...pick, toLo: Math.max(0, pick.lo - pick.you), toMid: Math.max(0, Math.round(mid - pick.you)),
    status: pick.you >= pick.hi ? 'above' : pick.you >= pick.lo ? 'inside' : 'below' }
}
export const TIER_LABEL: Record<Tier, string> = { reach: 'dream', target: 'strong chance', safety: 'backup', unknown: 'add your score' }

export type Evt = { uid: string; date: string; title: string; description: string }
/** Deadline and decision events for a set of schools, sorted by date. */
export function buildEvents(us: University[], deadlines: DeadlineEntry[]): Evt[] {
  return us.flatMap((u) => {
    const d = deadlines.find((x) => x.id === u.id)
    return (d?.rounds ?? []).flatMap((r) => [
      { uid: `${u.id}-${r.type}-dl`, date: r.deadline, title: `${u.name}: ${r.type} deadline`, description: d!.source },
      ...(r.decision ? [{ uid: `${u.id}-${r.type}-dec`, date: r.decision, title: `${u.name}: ${r.type} decision`, description: d!.source }] : []),
    ])
  }).sort((a, b) => a.date.localeCompare(b.date))
}

/** Tuition in CAD for a user-supplied exchange rate (CAD per 1 USD); null when unknown. */
export function toCad(usd: number | null, rate: number): number | null {
  return usd != null && rate > 0 ? Math.round(usd * rate) : null
}
