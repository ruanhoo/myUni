# Contributing

The most valuable contributions are **data**: accurate deadlines, rankings, and school/major info.

1. Find the university's `id` (College Scorecard UNITID) in `public/data/universities.json`.
2. Edit the YAML in `data/curated/`. Every deadline entry needs `cycle`, an official `source` URL and `lastVerified` (YYYY-MM-DD).
3. Only enter facts you verified on an official page. Leave out anything uncertain. Do not paste copyrighted ranking lists —
   cite one position with source, year and URL.
4. Run `npm run data:build && npm test && npm run lint`, then open a PR.

Example deadline entry:
```yaml
- id: 166027
  cycle: 2026-27
  platform: [Common App, Coalition]
  testPolicy: required
  rounds:
    - { type: REA, deadline: 2026-11-01, decision: 2026-12-15 }
    - { type: RD, deadline: 2027-01-01, decision: 2027-03-31 }
  source: https://college.harvard.edu/admissions/apply/first-year-applicants
  lastVerified: 2026-12-17
```
Code changes: keep PRs small and add tests for logic in `src/lib.ts`.
