import { familyOf } from './taxonomy'
import type { MajorRow, University } from './schema'

export type FamilyShare = { family: string; awards: number; share: number }

/** Bachelor's degrees grouped by field family, largest first. */
export function familyShares(rows: MajorRow[]): FamilyShare[] {
  const total = rows.reduce((s, r) => s + r.awards, 0)
  const m = new Map<string, number>()
  for (const r of rows) m.set(familyOf(r.cip), (m.get(familyOf(r.cip)) ?? 0) + r.awards)
  return [...m].map(([family, awards]) => ({ family, awards, share: total ? awards / total : 0 })).sort((a, b) => b.awards - a.awards)
}

/** 1-based rank of `u` among `all` on a metric (higher=better unless asc), or null when missing. */
export function rankOf(u: University, all: University[], f: (x: University) => number | null, asc = false): { rank: number; of: number } | null {
  const v = f(u)
  if (v == null) return null
  const vals = all.map(f).filter((x): x is number => x != null)
  return { rank: vals.filter((x) => (asc ? x < v : x > v)).length + 1, of: vals.length }
}

// ---- Find-your-major quiz ----
export type MQ = { text: string; options: { label: string; fam: string[] }[] }
export const MAJOR_QUIZ: MQ[] = [
  { text: 'It is Saturday and you have free time. What sounds best?', options: [
    { label: 'Build or fix something (code, robot, circuit)', fam: ['Engineering', 'Computer & Information Sciences'] },
    { label: 'Read, write or debate ideas', fam: ['English', 'Philosophy & Religion', 'History'] },
    { label: 'Run an experiment or explore nature', fam: ['Biological & Biomedical Sciences', 'Physical Sciences'] },
    { label: 'Make art, music or a film', fam: ['Visual & Performing Arts', 'Architecture & Planning'] } ] },
  { text: 'Which school subject do you enjoy most?', options: [
    { label: 'Math', fam: ['Mathematics & Statistics', 'Computer & Information Sciences', 'Engineering'] },
    { label: 'Biology or chemistry', fam: ['Biological & Biomedical Sciences', 'Health Professions', 'Physical Sciences'] },
    { label: 'History or social studies', fam: ['History', 'Social Sciences', 'Public Administration & Social Service'] },
    { label: 'Languages or literature', fam: ['English', 'Languages & Linguistics', 'Communication & Journalism'] } ] },
  { text: 'What kind of problem would you most like to solve?', options: [
    { label: 'Make technology faster and smarter', fam: ['Computer & Information Sciences', 'Engineering'] },
    { label: 'Help people stay healthy', fam: ['Health Professions', 'Biological & Biomedical Sciences', 'Psychology'] },
    { label: 'Improve how society and governments work', fam: ['Social Sciences', 'Public Administration & Social Service', 'Legal Studies'] },
    { label: 'Grow or run a business', fam: ['Business', 'Social Sciences'] } ] },
  { text: 'In a group project, you are usually the one who…', options: [
    { label: 'Works out the numbers and the plan', fam: ['Mathematics & Statistics', 'Business', 'Engineering'] },
    { label: 'Does the research and writes it up', fam: ['History', 'English', 'Social Sciences'] },
    { label: 'Designs how it looks and feels', fam: ['Visual & Performing Arts', 'Architecture & Planning', 'Communication & Journalism'] },
    { label: 'Understands what teammates need', fam: ['Psychology', 'Education', 'Public Administration & Social Service'] } ] },
  { text: 'Which headline would you click first?', options: [
    { label: 'New AI model learns to code', fam: ['Computer & Information Sciences', 'Mathematics & Statistics'] },
    { label: 'Scientists discover a new species or planet', fam: ['Biological & Biomedical Sciences', 'Physical Sciences', 'Natural Resources & Environment'] },
    { label: 'Court case changes a major law', fam: ['Legal Studies', 'Social Sciences', 'Philosophy & Religion'] },
    { label: 'Startup raises money for a big idea', fam: ['Business', 'Engineering'] } ] },
]

/** Sums family votes, returns families best first. */
export function scoreMajors(answers: number[]): { family: string; score: number }[] {
  const s = new Map<string, number>()
  answers.forEach((a, i) => MAJOR_QUIZ[i]?.options[a]?.fam.forEach((f) => s.set(f, (s.get(f) ?? 0) + 1)))
  return [...s].map(([family, score]) => ({ family, score })).sort((a, b) => b.score - a.score || a.family.localeCompare(b.family))
}

/** Schools ranked by the share of bachelor's degrees awarded in a family (needs enough degrees to be meaningful). */
export function topSchoolsFor(family: string, us: University[], majors: Record<string, MajorRow[]>, n = 5) {
  return us.map((u) => {
    const fs = familyShares(majors[String(u.id)] ?? []).find((x) => x.family === family)
    return { u, awards: fs?.awards ?? 0, share: fs?.share ?? 0 }
  }).filter((x) => x.awards > 0).sort((a, b) => b.share - a.share).slice(0, n)
}
