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
  colleges: z.array(z.object({
    name: z.string(), url: z.string().url().optional(), category: z.string().optional(),
    description: z.string().optional(), descriptionSource: z.string().url().optional(),
    departments: z.array(z.string()).default([]), majors: z.array(z.string()).default([]),
    entering: z.number().optional().describe('first-year students entering this college, if officially published'),
    enteringYear: z.number().optional(), note: z.string().optional(),
  })),
  url: z.string().url().optional(),
  sources: z.array(z.string().url()).default([]),
})
export type SchoolsEntry = z.infer<typeof SchoolsEntrySchema>

const url = z.string().url().optional()
export const ProfileEntrySchema = z.object({
  id: z.number(),
  urls: z.object({ admissions: url, apply: url, financialAid: url, academics: url }).default({}),
  application: z.object({
    fee: z.number().optional(), feeWaiverNote: z.string().optional(), interview: z.string().optional(),
    financialAidForms: z.array(z.string()).default([]), requirementsNote: z.string().optional(),
    internationalNote: z.string().optional(),
  }).default({ financialAidForms: [] }),
  classProfile: z.object({
    year: z.number(), applicants: z.number().optional(), admitted: z.number().optional(),
    enrolled: z.number().optional(), source: z.string().url(),
  }).optional(),
  sources: z.array(z.string().url()).default([]),
  lastVerified: isoDate,
})
export type ProfileEntry = z.infer<typeof ProfileEntrySchema>
export const ProfilesFile = z.array(ProfileEntrySchema)

export const DeadlinesFile = z.array(DeadlineEntrySchema)
export const RankingsFile = z.array(RankingEntrySchema)
export const SchoolsFile = z.array(SchoolsEntrySchema)

export const TopSchoolsFile = z.array(z.object({ id: z.number(), name: z.string(), group: z.enum(['ivy', 'peer']), aliases: z.array(z.string()).default([]) }))

export const HistoryRowSchema = z.object({
  year: z.number(), applicants: num, admitted: num, enrolled: num,
  satMath25: num, satMath75: num, satEbrw25: num, satEbrw75: num, act25: num, act75: num,
})
export type HistoryRow = z.infer<typeof HistoryRowSchema>
export const HistoryFile = z.record(z.string(), z.array(HistoryRowSchema))

export const MajorRowSchema = z.object({ cip: z.string(), title: z.string(), awards: z.number() })
export type MajorRow = z.infer<typeof MajorRowSchema>
export const MajorsFile = z.record(z.string(), z.array(MajorRowSchema))
