import { useEffect, useState } from 'react'
import { z } from 'zod'
import { DeadlinesFile, HistoryFile, MajorsFile, ProfilesFile, RankingsFile, SchoolsFile, UniversitySchema } from './schema'

const base = import.meta.env.BASE_URL
const load = <T,>(file: string, schema: z.ZodType<T>) =>
  fetch(`${base}data/${file}.json`).then((r) => r.json()).then((j) => schema.parse(j))

export function useData() {
  const [d, set] = useState<null | {
    universities: z.infer<typeof UniversitySchema>[]
    deadlines: z.infer<typeof DeadlinesFile>
    rankings: z.infer<typeof RankingsFile>
    schools: z.infer<typeof SchoolsFile>
    profiles: z.infer<typeof ProfilesFile>
    history: z.infer<typeof HistoryFile>
    majors: z.infer<typeof MajorsFile>
  }>(null)
  const [error, setError] = useState<string>()
  useEffect(() => {
    Promise.all([
      load('universities', z.array(UniversitySchema)), load('deadlines', DeadlinesFile),
      load('rankings', RankingsFile), load('schools', SchoolsFile), load('profiles', ProfilesFile),
      load('history', HistoryFile), load('majors', MajorsFile),
    ]).then(([universities, deadlines, rankings, schools, profiles, history, majors]) =>
      set({ universities, deadlines, rankings, schools, profiles, history, majors }))
      .catch((e) => setError(String(e)))
  }, [])
  return { data: d, error }
}

export function useLocal<T>(key: string, init: T) {
  const [v, set] = useState<T>(() => {
    try { const s = localStorage.getItem('myuni:' + key); return s ? (JSON.parse(s) as T) : init } catch { return init }
  })
  useEffect(() => { localStorage.setItem('myuni:' + key, JSON.stringify(v)) }, [key, v])
  return [v, set] as const
}
