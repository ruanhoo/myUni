import { describe, expect, it } from 'vitest'
import { areaStats, growthBadges, nudge, type Entry } from './growth'

const e = (area: Entry['area'], hours = 0, note = ''): Entry => ({ id: Math.random().toString(), area, title: 't', hours, note, date: '2026-01-01' })

describe('growth', () => {
  it('computes levels capped at 1', () => {
    const s = areaStats([e('service', 100), e('service')])
    expect(s.find((x) => x.id === 'service')).toMatchObject({ entries: 2, hours: 100, level: 1 })
    expect(s.find((x) => x.id === 'academics')?.level).toBe(0)
  })
  it('awards badges', () => {
    const es = [e('service', 0, 'a'), e('academics', 0, 'b'), e('creativity', 0, 'c'), e('wellbeing')]
    const b = Object.fromEntries(growthBadges(es).map((x) => [x.id, x.on]))
    expect(b).toEqual({ explorer: true, deep: false, reflector: true })
  })
  it('nudges only after something is logged', () => {
    expect(nudge([])).toBeNull()
    expect(nudge([e('service')])?.text).toMatch(/quiet so far/)
  })
})
