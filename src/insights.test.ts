import { describe, expect, it } from 'vitest'
import { familyShares, scoreMajors, rankOf, MAJOR_QUIZ } from './insights'
import type { University } from './schema'

describe('insights', () => {
  it('groups degrees into families with shares', () => {
    const r = familyShares([{ cip: '11.01', title: 'CS', awards: 30 }, { cip: '11.07', title: 'CS2', awards: 30 }, { cip: '52.02', title: 'Biz', awards: 40 }])
    expect(r[0]).toMatchObject({ family: 'Computer & Information Sciences', awards: 60, share: 0.6 })
  })
  it('scores quiz answers', () => {
    const r = scoreMajors(MAJOR_QUIZ.map(() => 0))
    expect(r.length).toBeGreaterThan(0)
    expect(r[0].score).toBeGreaterThanOrEqual(r[r.length - 1].score)
  })
  it('ranks on a metric', () => {
    const u = (id: number, a: number | null) => ({ id, admissionRate: a }) as University
    const all = [u(1, 0.05), u(2, 0.2), u(3, null)]
    expect(rankOf(all[0], all, (x) => x.admissionRate, true)).toEqual({ rank: 1, of: 2 })
    expect(rankOf(all[2], all, (x) => x.admissionRate, true)).toBeNull()
  })
})
