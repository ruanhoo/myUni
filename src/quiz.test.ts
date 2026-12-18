import { describe, expect, it } from 'vitest'
import { buildRound } from './quiz'
import type { University } from './schema'

const mk = (id: number, o: Partial<University> = {}): University => ({
  id, name: `U${id}`, group: 'peer', aliases: [], city: 'C', state: ['CA', 'NY', 'MA', 'TX', 'IL'][id % 5], control: id % 2 ? 'public' : 'private-nonprofit',
  url: null, size: 1000 * id, admissionRate: id / 20, satMath25: null, satMath75: null, satEbrw25: null, satEbrw75: null,
  act25: null, act75: null, tuitionIn: null, tuitionOut: null, netPrice: null, gradRate: id / 12, lat: null, lon: null, ...o,
})

describe('buildRound', () => {
  it('returns up to 10 questions with a valid answer index', () => {
    const us = Array.from({ length: 12 }, (_, i) => mk(i + 1))
    const r = buildRound(us)
    expect(r.length).toBeGreaterThan(0)
    expect(r.length).toBeLessThanOrEqual(10)
    for (const q of r) { expect(q.options[q.answer]).toBeTruthy(); expect(new Set(q.options).size).toBe(q.options.length) }
  })
  it('still works with no data', () => {
    expect(buildRound([]).length).toBeGreaterThan(0)
  })
})
