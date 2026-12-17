import { describe, expect, it } from 'vitest'
import { applyFilters, classify, defaultFilters, gap, toIcs } from './lib'
import { DeadlineEntrySchema, type University } from './schema'

const u = (o: Partial<University>): University => ({
  id: 1, name: 'Test U', group: 'peer', aliases: [], city: 'Town', state: 'CA', control: 'public', url: null, size: 1000,
  admissionRate: 0.5, satMath25: 600, satMath75: 700, satEbrw25: 600, satEbrw75: 700,
  act25: 26, act75: 32, tuitionIn: 1, tuitionOut: 2, netPrice: 10000, gradRate: 0.8, lat: 0, lon: 0, ...o,
})

describe('applyFilters', () => {
  const list = [u({ id: 1, name: 'Alpha' }), u({ id: 2, name: 'Beta', state: 'NY', admissionRate: 0.05 })]
  it('filters by text and state', () => {
    expect(applyFilters(list, { ...defaultFilters, q: 'alp' }).map((x) => x.id)).toEqual([1])
    expect(applyFilters(list, { ...defaultFilters, state: 'NY' }).map((x) => x.id)).toEqual([2])
  })
  it('filters by admission rate', () => {
    expect(applyFilters(list, { ...defaultFilters, maxAdmit: 10 }).map((x) => x.id)).toEqual([2])
  })
})

describe('search aliases', () => {
  const ucla = u({ id: 3, name: 'University of California, Los Angeles', aliases: ['UCLA'] })
  const mit = u({ id: 4, name: 'Massachusetts Institute of Technology', aliases: ['MIT'] })
  it('finds by abbreviation, case/punctuation-insensitive', () => {
    expect(applyFilters([ucla, mit], { ...defaultFilters, q: 'ucla' })).toEqual([ucla])
    expect(applyFilters([ucla, mit], { ...defaultFilters, q: 'M.I.T' })).toEqual([mit])
    expect(applyFilters([ucla, mit], { ...defaultFilters, q: 'massachusetts' })).toEqual([mit])
  })
})

describe('classify', () => {
  it('very selective schools are never safety', () => {
    expect(classify(u({ admissionRate: 0.04 }), 1500, null)).toBe('target')
    expect(classify(u({ admissionRate: 0.04 }), 1250, null)).toBe('reach')
  })
  it('moderate schools: safety above range, target within, reach below', () => {
    expect(classify(u({ admissionRate: 0.5 }), 1450, null)).toBe('safety')
    expect(classify(u({ admissionRate: 0.5 }), 1300, null)).toBe('target')
    expect(classify(u({ admissionRate: 0.5 }), 1100, null)).toBe('reach')
  })
  it('falls back to ACT, unknown without scores', () => {
    expect(classify(u({ admissionRate: 0.5 }), null, 34)).toBe('safety')
    expect(classify(u({}), null, null)).toBe('unknown')
  })
})

describe('toIcs', () => {
  it('emits all-day events with CRLF and escaping', () => {
    const s = toIcs([{ uid: 'a', date: '2026-11-01', title: 'X, Y' }])
    expect(s).toContain('DTSTART;VALUE=DATE:20261101')
    expect(s).toContain('DTEND;VALUE=DATE:20261102')
    expect(s).toContain('SUMMARY:X\\, Y')
    expect(s).toContain('\r\n')
  })
})

describe('schema', () => {
  it('rejects bad dates', () => {
    const r = DeadlineEntrySchema.safeParse({ id: 1, cycle: '2026-27', source: 'https://x.edu', lastVerified: '2026-12-01',
      rounds: [{ type: 'RD', deadline: 'Jan 1' }] })
    expect(r.success).toBe(false)
  })
})

describe('gap', () => {
  const s = u({ satMath25: 750, satMath75: 800, satEbrw25: 760, satEbrw75: 790 }) // 1510–1590
  it('computes distance below the range', () => {
    expect(gap(s, 1450, null)).toMatchObject({ metric: 'SAT', toLo: 60, toMid: 100, status: 'below' })
  })
  it('detects inside and above', () => {
    expect(gap(s, 1550, null)?.status).toBe('inside')
    expect(gap(s, 1600, null)?.status).toBe('above')
  })
  it('falls back to ACT and returns null without a score', () => {
    expect(gap(u({ satMath25: null }), null, 30)?.metric).toBe('ACT')
    expect(gap(s, null, null)).toBeNull()
  })
})
