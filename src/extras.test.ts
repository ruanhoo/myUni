import { describe, expect, it } from 'vitest'
import { clues, computeFacts } from './facts'
import { buildEvents, toCad } from './lib'
import type { University } from './schema'

const u = (id: number, o: Partial<University> = {}) => ({ id, name: `U${id}`, city: 'C', state: 'CA', control: 'public', size: 1000 * id,
  admissionRate: id / 10, gradRate: 0.9, tuitionIn: 10000, tuitionOut: 20000 + id, ...o }) as University

describe('extras', () => {
  it('computes facts from data', () => {
    const f = computeFacts([u(1), u(2), u(3)])
    expect(f[0]).toContain('U1')
    expect(f.join(' ')).toContain('largest campus')
    expect(computeFacts([])).toEqual([])
  })
  it('builds clues', () => { expect(clues(u(2)).length).toBeGreaterThanOrEqual(5); expect(clues(u(2))[0]).toMatch(/public/) })
  it('converts to CAD only with a rate', () => {
    expect(toCad(1000, 1.4)).toBe(1400); expect(toCad(1000, 0)).toBeNull(); expect(toCad(null, 1.4)).toBeNull()
  })
  it('builds sorted events', () => {
    const d = [{ id: 1, source: 's', rounds: [{ type: 'RD', deadline: '2027-01-05', decision: '2027-03-30' }, { type: 'ED', deadline: '2026-11-01' }] }] as never
    expect(buildEvents([u(1)], d).map((e) => e.date)).toEqual(['2026-11-01', '2027-01-05', '2027-03-30'])
  })
})
