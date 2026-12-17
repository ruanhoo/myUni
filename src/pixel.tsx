/** Tiny pixel-art sprites rendered as crisp SVG from character grids. */
const PAL: Record<string, string> = {
  G: '#5cb85c', g: '#3f9a45', K: '#1d2b1d', W: '#ffffff', R: '#e0574b', r: '#a83a32', P: '#ff9aa2',
  C: '#4fd6e0', c: '#2a9fb0', Y: '#f5c542', y: '#c9962a', B: '#8a6a43', b: '#5e4528', S: '#b9bfc7', s: '#7d838c',
  D: '#a67c52', E: '#6cbf4b', L: '#9be07a', N: '#2f6fb5', n: '#1f4f8a', O: '#f08a3c',
}
const SPRITES = {
  creeper: ['GGgGGGgG', 'GgGGGgGG', 'GKKGGKKG', 'GKKGgKKG', 'GGGKKGGG', 'gGKKKKGG', 'GGKKKKgG', 'GGKGGKGG'],
  heart: ['.RR.RR.', 'RPRRRRR', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'],
  diamond: ['..cCCc..', '.cCWCCc.', 'cCWCCCCc', 'cCCCCCCc', '.cCCCCc.', '..cCCc..', '...cc...'],
  pickaxe: ['.SSSSS..', 'S....SS.', '.....BSS', '....B..S', '...B....', '..B.....', '.B......', 'b.......'],
  sword: ['......SS', '.....SSs', '....SSs.', '...SSs..', 'Y.SSs...', '.YSs....', '.bY.....', 'b.......'],
  grass: ['EELEEELE', 'LEEEELEE', 'DDDDDDDD', 'DBDDDBDD', 'DDDBDDDD', 'DDDDDDBD', 'BDDDDDDD', 'DDBDDDDD'],
  book: ['.NNNNNN.', 'NnWWWWnN', 'NnWKKWnN', 'NnWWWWnN', 'NnWKKWnN', 'NnWWWWnN', 'NnnnnnnN', '.NNNNNN.'],
  orb: ['.LL.', 'LGGL', 'LGGL', '.LL.'],
  star: ['..Y..', '.YYY.', 'YYYYY', '.YYY.', '.Y.Y.'],
  chest: ['.BBBBBB.', 'BbbbbbbB', 'BBBYYBBB', 'BbbYybbB', 'BBBBBBBB', 'BbbbbbbB', 'BBBBBBBB', 'bbbbbbbb'],
} as const
export type SpriteName = keyof typeof SPRITES

export function Sprite({ name, size = 32, className = '', title }: { name: SpriteName; size?: number; className?: string; title?: string }) {
  const g = SPRITES[name], h = g.length, w = g[0].length
  return (
    <svg width={(size * w) / h} height={size} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className={`sprite ${className}`}
      role={title ? 'img' : 'presentation'} aria-label={title} aria-hidden={title ? undefined : true}>
      {g.flatMap((row, y) => [...row].map((ch, x) => (PAL[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PAL[ch]} /> : null)))}
    </svg>
  )
}

const TIPS = [
  'Tip: Canadian applicants file the CSS Profile, not FAFSA!',
  'Psst… check need-blind vs need-aware before you apply.',
  'Click “Compare” on up to 4 schools, then open the Compare tab.',
  'Try the “By major” tab to see which school is big in your field.',
  'Always verify deadlines on the official admissions site.',
  'Add schools to My list to earn XP on your checklist!',
]
export const randomTip = () => TIPS[Math.floor(Math.random() * TIPS.length)]

/** A mascot with a speech bubble that cycles tips. */
export function Mascot({ tip }: { tip: string }) {
  return (
    <div className="mascot flex items-end gap-3 mb-4">
      <Sprite name="creeper" size={64} className="bob" title="Creeper mascot" />
      <div className="bubble bg-white p-2 text-sm">{tip}</div>
    </div>
  )
}

/** XP bar made of pixel orbs. */
export function XpBar({ value, max }: { value: number; max: number }) {
  const pct = max ? (value / max) * 100 : 0
  return (
    <div className="xp" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <div className="xp-fill" style={{ width: `${pct}%` }} />
      <span className="xp-label">LVL {value}</span>
    </div>
  )
}
