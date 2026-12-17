# myUni – US College Application Planner

Free, open-source web app for planning US undergraduate applications: browse universities, compare them, see rankings and
schools/majors, track application deadlines, and export them to your calendar. Everything runs in your browser; your list,
scores and checklist are stored only in `localStorage`.

## Features
- Focused on the 8 Ivy League schools plus 19 non-Ivy peers of similar selectivity (list in `data/curated/top-schools.yaml`); filter by group, state, admission rate, SAT, net price
- University pages: admissions stats, cost, rankings (with sources), colleges/majors, deadlines
- Compare up to 4 schools
- My list with rough reach/target/safety labels from your SAT/ACT
- Deadline timeline with `.ics` export, plus an application checklist

## Data
| Data | Source | File |
|---|---|---|
| Scope: which schools | Project maintainers | `data/curated/top-schools.yaml` |
| Stats (admissions, cost, outcomes) | [College Scorecard](https://collegescorecard.ed.gov/data/) (US Dept. of Education) | `public/data/universities.json` (generated) |
| Deadlines, test policy, platform | Community-curated from official admissions pages | `data/curated/deadlines.yaml` |
| Rankings | Community-curated, attributed with source/year/URL | `data/curated/rankings.yaml` |
| Colleges & majors | Community-curated | `data/curated/schools.yaml` |

Curated entries are keyed by College Scorecard `UNITID` and validated by `src/schema.ts`. **Deadlines change every cycle —
always verify on the school's official site.** See [CONTRIBUTING.md](CONTRIBUTING.md).

## Development
```bash
npm install
npm run dev            # http://localhost:5173
npm test && npm run lint && npm run typecheck
npm run data:build     # validate curated YAML -> public/data/*.json
SCORECARD_API_KEY=... npm run data:fetch   # refresh Scorecard snapshot (free key: https://api.data.gov/signup/)
```
Stack: Vite, React, TypeScript, Tailwind, Zod, Vitest. Deployed to GitHub Pages by `.github/workflows/deploy.yml`.

## License
MIT. Scorecard data is US government public-domain data; ranking publishers' lists are not redistributed — only
attributed positions and links.

## Status
Early version. University stats cover the 27 schools in `top-schools.yaml`; curated deadlines/schools currently cover only Harvard, Stanford and
Yale (2026-27 cycle) and rankings are empty — **help wanted**, see CONTRIBUTING.md.

## Personalization

The app is tuned for an international applicant (a Canadian citizen living outside the US): costs show non-resident tuition rather than in-state tuition or US net price, FAFSA/state aid are flagged as not applicable, and each school's international-applicant note (English tests, need-blind vs need-aware, CSS Profile) is highlighted. Fork and adjust `intlTuition` in `src/lib.ts` and the notes in `src/pages/Detail.tsx` for other situations.
