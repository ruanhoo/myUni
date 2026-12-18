export const AREAS = [
  { id: 'academics', name: 'Academics & curiosity', icon: 'book', ideas: ['Read a book outside school and tell someone about it', 'Join a competition, club or online course in a subject you love', 'Start a small research or coding project'] },
  { id: 'leadership', name: 'Leadership & teamwork', icon: 'sword', ideas: ['Lead a club project, team or event', 'Mentor a younger student', 'Organise something with friends from scratch'] },
  { id: 'service', name: 'Service & community', icon: 'heart', ideas: ['Volunteer regularly with one cause', 'Help neighbours, a food bank or a local shelter', 'Teach or tutor others for free'] },
  { id: 'creativity', name: 'Creativity & arts', icon: 'diamond', ideas: ['Write, draw, make music or film something', 'Build something with your own design', 'Share your work online or at a school show'] },
  { id: 'wellbeing', name: 'Sports & wellbeing', icon: 'pickaxe', ideas: ['Play a sport or train regularly', 'Try a new outdoor activity', 'Build a sleep and exercise habit'] },
  { id: 'responsibility', name: 'Work & responsibility', icon: 'chest', ideas: ['A part-time job or helping at a family business', 'Caring for family members at home', 'Managing a real budget or long-term task'] },
] as const
export type AreaId = (typeof AREAS)[number]['id']

export type Entry = { id: string; area: AreaId; title: string; hours: number; note: string; date: string }

export type AreaStat = { id: AreaId; entries: number; hours: number; reflected: number; level: number }

/** Counts per area; level 0..1 grows with entries and hours, capping so piling on does not look "better". */
export function areaStats(es: Entry[]): AreaStat[] {
  return AREAS.map((a) => {
    const mine = es.filter((e) => e.area === a.id)
    const hours = mine.reduce((s, e) => s + (e.hours || 0), 0)
    return { id: a.id, entries: mine.length, hours, reflected: mine.filter((e) => e.note.trim().length > 0).length,
      level: Math.min(1, Math.max(mine.length / 3, hours / 60)) }
  })
}

export function growthBadges(es: Entry[]) {
  const st = areaStats(es)
  const active = st.filter((s) => s.entries > 0).length
  return [
    { id: 'explorer', name: 'Explorer', how: 'Log something in 4 different areas', on: active >= 4 },
    { id: 'deep', name: 'Deep Diver', how: 'Log 3 entries or 60 hours in one area', on: st.some((s) => s.level >= 1) },
    { id: 'reflector', name: 'Reflector', how: 'Write what you learned in 3 entries', on: es.filter((e) => e.note.trim()).length >= 3 },
  ]
}

/** Gentle, non-judging nudge: the quietest area, only after the student has logged something. */
export function nudge(es: Entry[]): { area: (typeof AREAS)[number]; text: string } | null {
  if (!es.length) return null
  const st = areaStats(es)
  const low = [...st].sort((a, b) => a.level - b.level)[0]
  if (low.level >= 1) return null
  const area = AREAS.find((a) => a.id === low.id)!
  return { area, text: `${area.name} is quiet so far. If it interests you, try: ${area.ideas[es.length % area.ideas.length].toLowerCase()}.` }
}
