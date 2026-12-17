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
