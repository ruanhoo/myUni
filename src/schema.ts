import { z } from 'zod'

const num = z.number().nullable()

export const UniversitySchema = z.object({
  id: z.number(),
  name: z.string(),
  city: z.string(),
  state: z.string(),
  group: z.enum(['ivy', 'peer']),
  aliases: z.array(z.string()).default([]),
  control: z.enum(['public', 'private-nonprofit']),
  url: z.string().nullable(),
  size: num,
  admissionRate: num,
  satMath25: num, satMath75: num, satEbrw25: num, satEbrw75: num,
  act25: num, act75: num,
  tuitionIn: num, tuitionOut: num, netPrice: num,
  gradRate: num,
  lat: num, lon: num,
})
export type University = z.infer<typeof UniversitySchema>

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use YYYY-MM-DD')

export const DeadlineRoundSchema = z.object({
  type: z.enum(['REA', 'ED', 'ED2', 'EA', 'RD', 'Rolling', 'Priority']),
  deadline: isoDate,
  decision: isoDate.optional(),
  note: z.string().optional(),
})

export const DeadlineEntrySchema = z.object({
  id: z.number().describe('College Scorecard UNITID'),
  platform: z.array(z.string()).default([]),
  testPolicy: z.enum(['required', 'optional', 'blind', 'flexible', 'unknown']).default('unknown'),
  essays: z.string().optional(),
  recommendations: z.string().optional(),
  rounds: z.array(DeadlineRoundSchema),
  cycle: z.string().describe('e.g. 2026-27'),
  yearInferred: z.boolean().default(false).describe('official page shows month/day only; year assigned from current cycle'),
  source: z.string().url(),
  lastVerified: isoDate,
})
export type DeadlineEntry = z.infer<typeof DeadlineEntrySchema>

export const RankingEntrySchema = z.object({
  id: z.number(),
  rankings: z.array(z.object({
    source: z.string(), year: z.number(), category: z.string(),
    rank: z.number().optional(), url: z.string().url(),
  })),
})
export type RankingEntry = z.infer<typeof RankingEntrySchema>

export const SchoolsEntrySchema = z.object({
  id: z.number(),
  colleges: z.array(z.object({ name: z.string(), majors: z.array(z.string()).default([]) })),
  url: z.string().url().optional(),
})
export type SchoolsEntry = z.infer<typeof SchoolsEntrySchema>

export const DeadlinesFile = z.array(DeadlineEntrySchema)
export const RankingsFile = z.array(RankingEntrySchema)
export const SchoolsFile = z.array(SchoolsEntrySchema)

export const TopSchoolsFile = z.array(z.object({ id: z.number(), name: z.string(), group: z.enum(['ivy', 'peer']), aliases: z.array(z.string()).default([]) }))
