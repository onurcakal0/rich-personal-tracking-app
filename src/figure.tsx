import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Ex, Mus } from './lib/exercises'

/* A side-view mannequin. A pose gives shoulder, hip, ankle and hand; knees and elbows are solved so limbs keep their length. */
type V = [number, number]
type Pose = { s: V; p: V; a: V; w: V; a2?: V; w2?: V }
type Move = { a: Pose; b: Pose; k?: 0 | 1 | -1; e?: 0 | 1 | -1; flip?: boolean; load?: 'hand' | 'back' | 'hip'; box?: [number, number, number, number][]; from?: V; slow?: boolean; toe?: V }
const st = { s: [100, 54] as V, p: [100, 104] as V, a: [100, 174] as V }
const lie = { s: [140, 122] as V, p: [90, 124] as V, a: [62, 174] as V }, BENCH: [number, number, number, number][] = [[82, 133, 92, 8], [92, 141, 6, 34], [158, 141, 6, 34]]
const quad = { s: [128, 118] as V, p: [82, 122] as V, a: [46, 172] as V, w: [130, 170] as V }
const up = (o: Pose, n: number): Pose => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [v[0], v[1] - n]])) as Pose
const M: Record<string, Move> = {
  squat: { a: { ...st, w: [110, 60] }, b: { s: [104, 100], p: [74, 140], a: [98, 174], w: [114, 106] }, load: 'back' },
  gsquat: { a: { ...st, w: [118, 74] }, b: { s: [104, 100], p: [74, 140], a: [98, 174], w: [124, 114] }, load: 'hand' },
  dead: { a: { s: [122, 92], p: [82, 122], a: [100, 174], w: [114, 144] }, b: { ...st, w: [106, 106] }, load: 'hand' },
  hinge: { a: { ...st, w: [106, 106] }, b: { s: [122, 88], p: [76, 108], a: [98, 174], w: [116, 140] }, load: 'hand' },
  gm: { a: { ...st, w: [110, 60] }, b: { s: [122, 86], p: [76, 108], a: [98, 174], w: [130, 94] }, load: 'back' },
  bench: { a: { ...lie, w: [138, 70] }, b: { ...lie, w: [134, 104] }, k: -1, e: 1, flip: true, load: 'hand', box: BENCH },
  fly: { a: { ...lie, w: [138, 70] }, b: { ...lie, w: [112, 100] }, k: -1, e: 1, flip: true, load: 'hand', box: BENCH },
  skull: { a: { ...lie, w: [138, 70] }, b: { ...lie, w: [166, 98] }, k: -1, e: 1, flip: true, load: 'hand', box: BENCH },
  pullo: { a: { ...lie, w: [138, 70] }, b: { ...lie, w: [186, 108] }, k: -1, e: 1, flip: true, load: 'hand', box: BENCH },
  floorp: { a: { s: [140, 164], p: [90, 164], a: [56, 174], w: [138, 112] }, b: { s: [140, 164], p: [90, 164], a: [56, 174], w: [134, 146] }, k: -1, e: 1, flip: true, load: 'hand' },
  push: { a: { s: [138, 122], p: [92, 140], a: [28, 170], w: [140, 174] }, b: { s: [142, 151], p: [94, 158], a: [28, 170], w: [140, 174] }, k: 0 },
  dip: { a: { s: [100, 50], p: [98, 100], a: [80, 150], w: [106, 102] }, b: { s: [108, 78], p: [96, 126], a: [74, 168], w: [106, 102] }, box: [[74, 102, 60, 5]] },
  bdip: { a: { s: [92, 72], p: [96, 120], a: [146, 172], w: [78, 120] }, b: { s: [90, 98], p: [98, 146], a: [146, 172], w: [78, 120] }, box: [[38, 120, 44, 8], [44, 128, 6, 46]] },
  ohp: { a: { ...st, w: [113, 52] }, b: { ...st, w: [104, 3] }, load: 'hand' },
  pike: { a: { s: [132, 138], p: [96, 104], a: [54, 162], w: [150, 174] }, b: { s: [130, 154], p: [92, 122], a: [48, 172], w: [150, 174] }, k: 0 },
  pulld: { a: { s: [92, 84], p: [90, 134], a: [128, 174], w: [108, 34] }, b: { s: [88, 84], p: [90, 134], a: [128, 174], w: [108, 82] }, load: 'hand', from: [112, -14], box: [[74, 143, 36, 7], [88, 150, 7, 25]] },
  pull: { a: { s: [100, 58], p: [98, 108], a: [82, 170], w: [104, 6] }, b: { s: [96, 30], p: [90, 79], a: [72, 142], w: [104, 6] }, box: [[74, 1, 60, 5]] },
  hang: { a: { s: [100, 58], p: [99, 108], a: [96, 178], w: [102, 6] }, b: { s: [101, 60], p: [102, 110], a: [104, 179], w: [102, 6] }, box: [[74, 1, 60, 5]], slow: true },
  row: { a: { s: [122, 86], p: [76, 108], a: [98, 174], w: [118, 138] }, b: { s: [122, 84], p: [76, 108], a: [98, 174], w: [98, 106] }, load: 'hand' },
  srow: { a: { s: [88, 88], p: [78, 137], a: [142, 160], w: [138, 98] }, b: { s: [78, 87], p: [78, 137], a: [142, 160], w: [94, 108] }, load: 'hand', from: [196, 110], box: [[54, 146, 44, 7], [70, 153, 7, 22]] },
  irow: { a: { s: [130, 150], p: [84, 160], a: [16, 172], w: [130, 98] }, b: { s: [128, 122], p: [82, 141], a: [16, 172], w: [130, 98] }, k: 0, e: 1, flip: true, box: [[104, 94, 52, 5]] },
  pushd: { a: { ...st, w: [126, 78] }, b: { ...st, w: [110, 107] }, load: 'hand', from: [134, -14] },
  cobra: { a: { s: [138, 160], p: [90, 166], a: [20, 170], w: [152, 174] }, b: { s: [130, 128], p: [90, 164], a: [20, 170], w: [148, 174] }, k: 0, slow: true },
  shrug: { a: { ...st, w: [104, 108] }, b: { s: [100, 46], p: [100, 104], a: [100, 174], w: [104, 100] }, load: 'hand' },
  raise: { a: { ...st, w: [106, 107] }, b: { ...st, w: [153, 56] }, e: 0, load: 'hand' },
  facep: { a: { ...st, w: [150, 50] }, b: { ...st, w: [118, 44] }, e: 1, load: 'hand', from: [198, 46] },
  curl: { a: { ...st, w: [106, 106] }, b: { ...st, w: [124, 64] }, load: 'hand' },
  ohtri: { a: { ...st, w: [84, 30] }, b: { ...st, w: [102, 2] }, load: 'hand' },
  plank: { a: { s: [138, 137], p: [92, 148], a: [24, 171], w: [166, 173] }, b: { s: [138, 135], p: [92, 143], a: [24, 171], w: [166, 173] }, k: 0, slow: true },
  walk: { a: { s: [102, 54], p: [100, 104], a: [130, 170], a2: [70, 168], w: [84, 102], w2: [120, 100] }, b: { s: [102, 54], p: [100, 104], a: [70, 168], a2: [130, 170], w: [120, 100], w2: [84, 102] }, load: 'hand' },
  legp: { a: { s: [52, 110], p: [86, 146], a: [142, 106], w: [92, 150] }, b: { s: [52, 110], p: [86, 146], a: [118, 120], w: [92, 150] }, box: [[60, 152, 40, 7]] },
  wall: { a: { s: [62, 88], p: [62, 138], a: [98, 174], w: [90, 136] }, b: { s: [62, 90], p: [62, 140], a: [98, 174], w: [90, 138] }, box: [[40, 20, 8, 155]], slow: true },
  lunge: { a: { s: [100, 56], p: [100, 106], a: [120, 174], a2: [74, 172], w: [104, 108] }, b: { s: [99, 86], p: [98, 136], a: [128, 174], a2: [56, 168], w: [103, 138] }, load: 'hand' },
  step: { a: { s: [104, 56], p: [92, 104], a: [130, 146], a2: [84, 174], w: [104, 108] }, b: { s: [128, 28], p: [126, 78], a: [128, 146], a2: [112, 142], w: [132, 80] }, box: [[106, 148, 56, 27]], load: 'hand' },
  legext: { a: { s: [72, 78], p: [76, 126], a: [112, 164], w: [84, 128] }, b: { s: [70, 78], p: [76, 126], a: [148, 128], w: [84, 128] }, box: [[56, 136, 50, 7], [76, 143, 7, 32]] },
  legcurl: { a: { s: [62, 122], p: [110, 124], a: [180, 126], w: [58, 156] }, b: { s: [62, 122], p: [110, 124], a: [152, 80], w: [58, 156] }, k: -1, flip: true, box: [[44, 133, 104, 8], [58, 141, 6, 34], [134, 141, 6, 34]] },
  nordic: { a: { s: [100, 84], p: [96, 133], a: [64, 172], w: [122, 112] }, b: { s: [162, 116], p: [122, 146], a: [64, 172], w: [186, 150] } },
  calf: { a: { ...st, w: [104, 107] }, b: { ...up({ ...st, w: [104, 107] }, 11) }, load: 'hand', toe: [114, 177] },
  thrust: { a: { s: [58, 122], p: [88, 160], a: [136, 174], w: [90, 142] }, b: { s: [58, 122], p: [106, 124], a: [136, 174], w: [100, 114] }, load: 'hip', box: [[20, 128, 34, 47]] },
  kick: { a: { s: [118, 64], p: [90, 104], a: [92, 174], a2: [88, 172], w: [146, 84] }, b: { s: [118, 64], p: [90, 104], a: [92, 174], a2: [32, 138], w: [146, 84] } },
  swing: { a: { s: [118, 88], p: [74, 112], a: [98, 174], w: [88, 132] }, b: { ...st, w: [152, 62] }, e: 0, load: 'hand' },
  crunch: { a: { s: [42, 166], p: [92, 166], a: [138, 174], w: [40, 146] }, b: { s: [52, 138], p: [92, 166], a: [138, 174], w: [58, 114] } },
  legr: { a: { s: [100, 58], p: [100, 108], a: [100, 179], w: [102, 6] }, b: { s: [98, 58], p: [102, 107], a: [168, 90], w: [102, 6] }, k: 0, box: [[74, 1, 60, 5]] },
  lyleg: { a: { s: [44, 166], p: [94, 166], a: [165, 160], w: [84, 174] }, b: { s: [44, 166], p: [94, 166], a: [110, 97], w: [84, 174] }, k: 0 },
  wheel: { a: { s: [112, 92], p: [80, 130], a: [46, 172], w: [126, 142] }, b: { s: [150, 128], p: [104, 146], a: [46, 172], w: [186, 162] }, load: 'hand' },
  climb: { a: { s: [138, 122], p: [92, 136], a: [28, 170], a2: [114, 160], w: [140, 174] }, b: { s: [138, 122], p: [92, 136], a: [114, 160], a2: [28, 170], w: [140, 174] } },
  bird: { a: { ...quad, w2: [128, 170], a2: [48, 172] }, b: { ...quad, w2: [178, 104], a2: [12, 110] }, slow: true },
  run: { a: { s: [108, 53], p: [100, 102], a: [138, 152], a2: [48, 144], w: [80, 92], w2: [138, 74] }, b: { s: [108, 53], p: [100, 102], a: [48, 144], a2: [138, 152], w: [138, 74], w2: [80, 92] } },
  rower: { a: { s: [102, 99], p: [86, 146], a: [126, 160], w: [148, 112] }, b: { s: [42, 99], p: [56, 146], a: [126, 160], w: [66, 112] }, load: 'hand', from: [192, 112], box: [[28, 157, 140, 5]] },
  bike: { a: { s: [112, 68], p: [82, 108], a: [122, 168], a2: [100, 140], w: [150, 98] }, b: { s: [112, 68], p: [82, 108], a: [100, 140], a2: [122, 168], w: [150, 98] }, box: [[66, 113, 26, 6], [144, 100, 14, 5], [106, 150, 9, 9]] },
  swim: { a: { s: [122, 92], p: [74, 95], a: [6, 92], w: [174, 84], w2: [88, 124] }, b: { s: [122, 90], p: [74, 95], a: [6, 102], w: [88, 124], w2: [174, 84] }, k: 0, box: [[0, 112, 200, 2]] },
  box: { a: { s: [100, 56], p: [98, 106], a: [122, 172], a2: [76, 172], w: [124, 50], w2: [122, 58] }, b: { s: [108, 56], p: [99, 106], a: [122, 172], a2: [76, 172], w: [160, 52], w2: [122, 56] } },
  hop: { a: { ...st, w: [118, 98] }, b: up({ ...st, w: [118, 98] }, 14) },
  burpee: { a: { s: [138, 122], p: [92, 140], a: [28, 170], w: [140, 174] }, b: { s: [102, 40], p: [100, 90], a: [99, 158], w: [112, -8] } },
  jump: { a: { s: [116, 96], p: [80, 134], a: [100, 174], w: [72, 126] }, b: { s: [102, 36], p: [100, 86], a: [97, 154], w: [114, -10] } },
  fold: { a: { ...st, w: [104, 107] }, b: { s: [122, 142], p: [88, 106], a: [100, 174], w: [114, 172] }, slow: true },
  sfold: { a: { s: [72, 114], p: [70, 164], a: [142, 170], w: [102, 152] }, b: { s: [112, 138], p: [70, 164], a: [142, 170], w: [146, 160] }, k: 0, slow: true },
  qst: { a: { ...st, a2: [92, 172], w: [98, 106] }, b: { ...st, a2: [70, 114], w: [74, 106] }, slow: true },
  child: { a: { s: [122, 126], p: [80, 128], a: [50, 172], w: [152, 172] }, b: { s: [110, 156], p: [64, 144], a: [50, 172], w: [162, 172] }, slow: true },
  cat: { a: { ...quad, s: [128, 114], p: [82, 126] }, b: { ...quad, s: [126, 124], p: [84, 116] }, slow: true },
}
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const joint = (a: V, b: V, l1: number, l2: number, sign: number): V => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1
  if (!sign || d >= l1 + l2) return [a[0] + dx * l1 / (l1 + l2), a[1] + dy * l1 / (l1 + l2)]
  const q = Math.max(Math.abs(l1 - l2) + .5, d), x = (q * q + l1 * l1 - l2 * l2) / (2 * q), h = Math.sqrt(Math.max(0, l1 * l1 - x * x))
  return [a[0] + dx / d * x + dy / d * h * sign, a[1] + dy / d * x - dx / d * h * sign]
}
const P = (...v: V[]) => v.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('')
/** A point along a→b pushed sideways; positive side is the front of a standing body. */
const off = (a: V, b: V, t: number, n: number): V => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [a[0] + dx * t + dy / d * n, a[1] + dy * t - dx / d * n] }

export function Figure({ x, play, size = 200, at: hold = .8 }: { x: Pick<Ex, 'mv' | 'pri' | 'sec' | 'eq'>; play?: boolean; size?: number | string; at?: number }) {
  const m = M[x.mv] ?? M.plank, still = useReducedMotion(), [t, setT] = useState(play ? 0 : hold), ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    if (!play || still) return
    let r = 0; const t0 = performance.now(), per = m.slow ? 5200 : x.mv === 'run' || x.mv === 'climb' || x.mv === 'hop' ? 900 : 2700
    const f = (n: number) => { const u = ((n - t0) % per) / per; setT((1 - Math.cos(u * Math.PI * 2)) / 2); r = requestAnimationFrame(f) }
    r = requestAnimationFrame(f); return () => cancelAnimationFrame(r)
  }, [play, x.mv, still])
  const at = (k: 's' | 'p' | 'a' | 'w') => lerp(m.a[k], m.b[k], t), s = at('s'), p = at('p'), a = at('a'), w = at('w')
  const a2 = m.a.a2 && m.b.a2 ? lerp(m.a.a2, m.b.a2, t) : [a[0] - 5, a[1] - 1] as V, w2 = m.a.w2 && m.b.w2 ? lerp(m.a.w2, m.b.w2, t) : [w[0] - 3, w[1] - 1] as V
  const ks = m.k ?? 1, es = m.e ?? -1, k = joint(p, a, 36, 37, ks), k2 = joint(p, a2, 36, 37, ks), e = joint(s, w, 27, 27, es), e2 = joint(s, w2, 27, 27, es)
  const L = Math.hypot(s[0] - p[0], s[1] - p[1]) || 1, u: V = [(s[0] - p[0]) / L, (s[1] - p[1]) / L], head: V = [s[0] + u[0] * 22, s[1] + u[1] * 22], F = m.flip ? -1 : 1
  const foot = (q: V, kn: V): V => { if (m.toe && q === a) return m.toe; const dx = q[0] - kn[0], dy = q[1] - kn[1], d = Math.hypot(dx, dy) || 1, g = dy / d; return g > .55 ? [q[0] + 13, Math.min(178, q[1] + 3)] : [q[0] + dy / d * 11 * F + dx / d * 3, q[1] - dx / d * 11 * F + 1] }
  /* muscles: a short stroke on the right side of the right bone */
  const hi = (mu: Mus, c: string) => {
    const seg = (A: V, B: V, t1: number, t2: number, n: number, wd: number) => <path key={mu} d={P(off(A, B, t1, n * F), off(A, B, t2, n * F))} className={c} strokeWidth={wd} />
    switch (mu) {
      case 'quads': return seg(p, k, .2, .85, 4, 8.5); case 'hams': return seg(p, k, .3, .9, -4, 7.5); case 'adductors': return seg(p, k, .15, .6, 0, 8); case 'glutes': return seg(p, k, -.02, .12, -6, 13); case 'calves': return seg(k, a, .12, .55, -3, 7.5)
      case 'chest': return seg(s, p, .16, .36, -6, 12); case 'abs': return seg(s, p, .5, .88, -6.5, 8.5); case 'obliques': return seg(s, p, .5, .85, -1, 9)
      case 'lats': return seg(s, p, .24, .62, 5.5, 10); case 'traps': return seg(s, p, -.14, .16, 6, 8); case 'lowback': return seg(s, p, .66, .92, 6, 8)
      case 'fdelt': return seg(s, e, -.02, .16, 3, 10); case 'sdelt': return seg(s, e, -.02, .2, 0, 11); case 'rdelt': return seg(s, e, -.02, .16, -3.5, 10)
      case 'biceps': return seg(s, e, .32, .86, 2.6, 7); case 'triceps': return seg(s, e, .3, .9, -2.8, 7); case 'forearm': return seg(e, w, .1, .65, 0, 7)
    }
  }
  const arm = (E: V, W: V, c: string) => <><path d={P(s, E)} className={c} strokeWidth="12" /><path d={P(E, W)} className={c} strokeWidth="9.5" /><circle cx={W[0]} cy={W[1]} r="5" className={c + ' fl'} /></>
  const leg = (K: V, A: V, c: string) => <><path d={P(p, K)} className={c} strokeWidth="18" /><path d={P(K, A)} className={c} strokeWidth="12" /><path d={P(A, foot(A, K))} className={c} strokeWidth="8" /><path d={P(p, lerp(p, K, .42))} className="fg-s" strokeWidth="19.500" /></>
  const L0: V | null = m.load === 'hand' ? w : m.load === 'back' ? [s[0] - 7 * u[1] * -1 - 4, s[1] - 3] : m.load === 'hip' ? off(s, p, .97, -14 * F) : null
  const gear = L0 && (x.eq === 'B' ? <g><circle cx={L0[0]} cy={L0[1]} r="17" className="g1" /><circle cx={L0[0]} cy={L0[1]} r="11" className="g2" /><circle cx={L0[0]} cy={L0[1]} r="3.500" className="g3" /></g>
    : x.eq === 'D' ? <g><circle cx={L0[0]} cy={L0[1]} r="8.500" className="g1" /><circle cx={L0[0]} cy={L0[1]} r="3.500" className="g3" /></g>
      : x.eq === 'K' ? <g><path d={`M${L0[0] - 6} ${L0[1] + 5}Q${L0[0] - 7} ${L0[1] - 5} ${L0[0]} ${L0[1] - 5}T${L0[0] + 6} ${L0[1] + 5}`} className="gl" /><circle cx={L0[0]} cy={L0[1] + 12} r="10" className="g1" /></g>
        : x.eq === 'T' ? <circle cx={L0[0]} cy={L0[1]} r="10" className="g1" /> : 'CML'.includes(x.eq) && m.load === 'hand' ? <circle cx={L0[0]} cy={L0[1]} r="4.500" className="g3" /> : null)
  return <svg ref={ref} className="fig" viewBox="-4 -22 208 206" width={size} height={size} aria-hidden>
    <ellipse cx={(p[0] + a[0]) / 2} cy="180" rx="66" ry="3.500" className="fg-f" />
    {m.box?.map((r, i) => <rect key={i} x={r[0]} y={r[1]} width={r[2]} height={r[3]} rx="2.500" className="fg-b" />)}
    {m.from && 'CML'.includes(x.eq) && <path d={P(m.from, w)} className="fg-c" />}
    {arm(e2, w2, 'fg-2')}{leg(k2, a2, 'fg-2')}
    <path d={P(lerp(s, p, .1), lerp(s, p, .5))} className="fg-1" strokeWidth="25" /><path d={P(lerp(s, p, .35), p)} className="fg-1" strokeWidth="20" /><path d={P(s, head)} className="fg-1" strokeWidth="9" /><ellipse cx={head[0]} cy={head[1]} rx="9.500" ry="11.500" transform={`rotate(${Math.atan2(u[0], -u[1]) * 57.3} ${head[0]} ${head[1]})`} className="fg-1 fl" />
    {leg(k, a, 'fg-1')}
    {x.sec.filter(q => !/delt|biceps|triceps|forearm/.test(q)).map(q => hi(q, 'm2'))}{x.pri.filter(q => !/delt|biceps|triceps|forearm/.test(q)).map(q => hi(q, 'm1'))}
    {m.load === 'back' && gear}{arm(e, w, 'fg-1')}{x.sec.filter(q => /delt|biceps|triceps|forearm/.test(q)).map(q => hi(q, 'm2'))}{x.pri.filter(q => /delt|biceps|triceps|forearm/.test(q)).map(q => hi(q, 'm1'))}
    {m.load !== 'back' && gear}
  </svg>
}

const FRONT: [Mus, string][] = [['traps', 'M53 31Q58 36 65 38L52 41Z'], ['chest', 'M51 44Q62 41 68 48Q68 60 58 63Q51 62 51 58Z'], ['fdelt', 'M65 39.500Q72 40 73 50Q70 53 67 47Z'], ['sdelt', 'M71.500 40Q78 44 77 56Q74 55 74 48Z'], ['biceps', 'M71 55Q77 57 78 66Q78 76 75 77Q71 69 71 55Z'], ['forearm', 'M75 80Q81 80 83 92Q86 104 83.500 109Q78 100 75 80Z'], ['abs', 'M51 65H57.500V98Q55 106 51 107Z'], ['obliques', 'M59 66Q64 63 65 70L63 96Q61 100 59 98Z'], ['quads', 'M55.500 110Q67 107 67 124Q68 144 62 152Q56 146 54.500 128Z'], ['adductors', 'M51 111L54 113Q53.500 126 54.500 138Q51 126 51 111Z'], ['calves', 'M58 159Q66 160 65 174Q64 186 61 192Q57 176 58 159Z']]
const BACK: [Mus, string][] = [['traps', 'M51 30Q57 36 66 39L58 48Q54 58 51 66Z'], ['rdelt', 'M66 40Q76 41 77 54Q70 54 66 47Z'], ['lats', 'M53 63Q58 50 66 50Q70 58 64 74Q60 82 54 83Z'], ['triceps', 'M71 56Q78 56 79 66Q79 76 76 78Q70 70 71 56Z'], ['forearm', 'M75 80Q81 80 83 92Q86 104 83.500 109Q78 100 75 80Z'], ['lowback', 'M51 85L58 83Q60 92 59 99L51 102Z'], ['glutes', 'M51 104Q64 100 67 112Q67 124 57 125Q51 122 51 112Z'], ['hams', 'M54 128Q66 126 67 136Q67 150 62 156Q56 150 54 128Z'], ['calves', 'M56 160Q67 158 67 172Q66 184 61 192Q56 180 56 160Z']]
/** Front and back; v gives 0..1 per muscle. */
export function BodyMap({ v, on, sel }: { v: Partial<Record<Mus, number>>; on?: (m: Mus) => void; sel?: Mus | null }) {
  const side = (list: [Mus, string][], label: string) => <svg viewBox="8 0 84 208" className="bm" role="img" aria-label={label}>
    {[1, -1].map(k => <g key={k} transform={k < 0 ? 'translate(100 0) scale(-1 1)' : undefined}><g className="bm-b"><path d="M67 45L74 78L82 110" strokeWidth="12" /><circle cx="84" cy="116" r="4.500" /><path d="M58 108L60.500 152L60.500 194" strokeWidth="15" /><path d="M60 197L64 201" strokeWidth="9" /></g></g>)}
    <path d="M32 40Q50 31 68 40L63 78L66 112Q50 122 34 112L37 78Z" className="bm-b fl" /><rect x="45" y="20" width="10" height="16" className="bm-b fl" /><ellipse cx="50" cy="13" rx="8.500" ry="11" className="bm-b fl" />
    {[1, -1].map(k => <g key={k} transform={k < 0 ? 'translate(100 0) scale(-1 1)' : undefined}>{list.map(([m, d]) => <path key={m} d={d} className={`mus ${sel === m ? 'sel' : ''} ${on ? 'tap' : ''}`} style={{ '--v': v[m] ?? 0 } as React.CSSProperties} onClick={on && (() => on(m))} />)}</g>)}
    {list === FRONT && <path d="M42.500 74H57.500M42.500 83H57.500M42.500 92H57.500M50 65V106" className="bm-l" />}</svg>
  return <div className="bms">{side(FRONT, 'Ön')}{side(BACK, 'Arka')}</div>
}
