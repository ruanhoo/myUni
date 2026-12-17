import type { Gap } from "./lib"
import type { HistoryRow } from './schema'

/** Tiny dependency-free SVG line chart. */
export function LineChart({ points, label, fmt }: { points: { x: number; y: number }[]; label: string; fmt: (y: number) => string }) {
  if (points.length < 2) return null
  const W = 300, H = 110, P = 24
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y)
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const sx = (x: number) => P + ((x - x0) / (x1 - x0 || 1)) * (W - 2 * P)
  const sy = (y: number) => H - P - ((y - y0) / (y1 - y0 || 1)) * (H - 2 * P)
  return (
    <figure className="bg-white p-3">
      <figcaption className="text-sm text-slate-600">{label}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full">
        <polyline fill="none" stroke="#4a9a34" strokeWidth="3" points={points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(' ')} />
        {points.map((p) => <rect key={p.x} x={sx(p.x) - 3} y={sy(p.y) - 3} width="6" height="6" fill="#f5c542" stroke="#2d2b38" />)}
        <text x={P} y={H - 6} fontSize="10" fill="#6a6778">{x0}</text>
        <text x={W - P} y={H - 6} fontSize="10" fill="#6a6778" textAnchor="end">{x1}</text>
        <text x={P} y={12} fontSize="10" fill="#6a6778">{fmt(y1)}</text>
        <text x={W - P} y={12} fontSize="10" fill="#6a6778" textAnchor="end">{fmt(y0)}</text>
      </svg>
    </figure>
  )
}

export const admitRate = (r: HistoryRow) => (r.applicants && r.admitted != null ? r.admitted / r.applicants : null)
export const yield_ = (r: HistoryRow) => (r.admitted && r.enrolled != null ? r.enrolled / r.admitted : null)

export function Bar({ value, max }: { value: number; max: number }) {
  return <div className="h-3 bg-slate-100" style={{ width: 160 }}><div className="h-3" style={{ width: `${(value / max) * 100}%`, background: '#6cbf4b' }} /></div>
}

/** Shows where your score sits against a school's middle-50% range, with a friendly next step. */
export function GapMeter({ g, policy }: { g: Gap | null; policy?: string }) {
  if (!g) return <p className="text-sm text-slate-500">Add your SAT or ACT in My list to see how far you are from this school.</p>
  const max = g.metric === 'SAT' ? 1600 : 36, min = g.metric === 'SAT' ? Math.min(g.lo, g.you) - 150 : Math.min(g.lo, g.you) - 6
  const at = (v: number) => `${Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100))}%`
  const unit = g.metric === 'SAT' ? 'points' : 'points'
  const msg = g.status === 'above' ? `You are above the middle range — your ${g.metric} is a strength here!`
    : g.status === 'inside' ? `You are inside the middle range. ${g.hi - g.you} ${unit} to the top of it.`
    : `${g.toLo} ${unit} to reach the bottom of the range, ${g.toMid} to the middle. That is a real, reachable goal.`
  return (
    <div className="gap text-sm">
      <div className="gap-track" aria-label={`${g.metric} ${g.you}, school range ${g.lo} to ${g.hi}`}>
        <i className="gap-band" style={{ left: at(g.lo), width: `calc(${at(g.hi)} - ${at(g.lo)})` }} />
        <i className="gap-you" style={{ left: at(g.you) }} />
      </div>
      <div className="flex justify-between text-xs text-slate-500"><span>{g.metric} {Math.round(min)}</span><span>School middle 50%: {g.lo}–{g.hi}</span><span>{max}</span></div>
      <p><b>You: {g.you}.</b> {msg}</p>
      {g.status === 'below' && <p className="text-slate-600">Next steps: practise your weakest section for 20 minutes a day (Khan Academy is free) and plan a retake{policy === 'optional' ? '; this school is test-optional, so you can also decide later whether to send scores' : ''}.</p>}
    </div>
  )
}
