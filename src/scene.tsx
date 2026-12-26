import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useS, toggleHabit, dayScore } from './store'
import { useXP } from './game'
import { useTick } from './App'
import { useNarrow } from './pages/week'
import { today } from './lib/date'

type Sky = { a: string; b: string; c: string; far: string; mid: string; near: string; snow: string; snow2: string; pine: string; dark: number }
/** The landscape has its own light: it follows the clock, not the theme. */
export const SKY: Record<'night' | 'dawn' | 'day' | 'dusk', Sky> = {
  night: { a: '#0d1230', b: '#24305f', c: '#4d5a92', far: '#2f3b6d', mid: '#26305c', near: '#1c254a', snow: '#8fa0d6', snow2: '#6b7db8', pine: '#131a38', dark: 1 },
  dawn: { a: '#3f3a6e', b: '#b4708f', c: '#f4b8a2', far: '#a47a9d', mid: '#7d5f8d', near: '#5c4a78', snow: '#fbe3e4', snow2: '#dcb7cb', pine: '#43375f', dark: .35 },
  day: { a: '#3f78b5', b: '#7fb0dc', c: '#d3e6f4', far: '#a3c1de', mid: '#7fa3c8', near: '#5e84ae', snow: '#ffffff', snow2: '#d3e2f0', pine: '#34557a', dark: 0 },
  dusk: { a: '#2c1f4f', b: '#8d3f68', c: '#f0916b', far: '#794a78', mid: '#5b3868', near: '#412b56', snow: '#e8bfc9', snow2: '#b98aa8', pine: '#2c1f42', dark: .7 },
}
export const phase = (h: number) => h < 6 || h >= 20 ? 'night' : h < 9 ? 'dawn' : h < 16 ? 'day' : 'dusk'
const HOUSES = [[70, 338, 1], [168, 352, .82], [262, 334, 1.05], [372, 350, .9], [470, 336, 1.12], [596, 352, .86], [1010, 350, .9], [1112, 336, 1.1], [1218, 352, .84], [1318, 336, 1.04], [1428, 350, .92], [1520, 338, 1.06]] as const
const ORDER = [4, 7, 2, 9, 0, 11, 5, 6, 3, 8, 1, 10]
/* phones see only the middle of the valley, so their village gathers there */
const NEAR_X = [[662, .74], [738, .62], [806, .72], [926, .66], [998, .78], [1064, .66]] as const, NEAR_ORDER = [2, 4, 0, 5, 3, 1]
/** Height of the front snow at x, so nothing sinks or floats. */
const ground = (x: number) => { const [x0, y0, cy, x1, y1] = x < 860 ? [420, 350, 370, 860, 346] : [860, 346, 322, 1260, 350], t = (x - x0) / (x1 - x0); return (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1 }
const NEAR = NEAR_X.map(([x, z]) => [x, ground(x) - 6 * z, z] as const), NEAR_PINES = [[632, .8], [700, .92], [772, .7], [870, .8], [962, .9], [1032, .74], [1094, .95]].map(([x, z]) => [x, z, ground(x) - 3] as const)
const PATH = [[640, 330], [690, 306], [748, 296], [724, 268], [772, 246], [822, 232], [796, 204], [832, 180], [858, 160], [846, 136], [866, 112]] as const

export function Scene() {
  const s = useS(), d = today(), { pct, lv } = useXP(), [tip, setTip] = useState<string | null>(null)
  useTick(60000)
  const small = useNarrow(720), houses = small ? NEAR : HOUSES, order = small ? NEAR_ORDER : ORDER
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60, ph = phase(now.getHours()), k = SKY[ph], winter = [11, 0, 1, 2].includes(now.getMonth())
  const done = dayScore(s).done, sun = ph === 'day' || ph === 'dawn' || ph === 'dusk', u = sun ? (h - 6) / 14 : (h >= 20 ? h - 20 : h + 4) / 10
  const ox = small ? 838 + u * 120 : 260 + u * 1080, oy = small ? -28 - Math.sin(u * Math.PI) * 16 : 150 - Math.sin(u * Math.PI) * 96
  const stars = useMemo(() => Array.from({ length: 70 }, (_, i) => [(i * 397) % 1600, (i * 173) % 190, .7 + (i % 4) * .35, (i % 9) * .5]), []), flakes = useMemo(() => Array.from({ length: 46 }, (_, i) => [(i * 61) % 100, 5 + (i % 6) * 1.6, (i * 1.37) % 9, 2 + (i % 3) * 1.4]), [])
  const seg = pct * (PATH.length - 1), si = Math.min(PATH.length - 2, Math.floor(seg)), f = seg - si, cx = PATH[si][0] + (PATH[si + 1][0] - PATH[si][0]) * f, cy = PATH[si][1] + (PATH[si + 1][1] - PATH[si][1]) * f
  const hb = s.habits.slice(0, 11), wire = (t: number) => 20 + Math.sin(t * Math.PI * 4) ** 2 * 26
  return <div className="scene" aria-hidden={false}>
    <svg viewBox={small ? '620 -90 480 490' : '0 0 1600 400'} preserveAspectRatio="xMidYMax slice" role="img" aria-label={`${ph === 'night' ? 'Gece' : ph === 'dawn' ? 'Şafak' : ph === 'day' ? 'Gündüz' : 'Akşam'} manzarası. ${done} pencere yanıyor.`}>
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={k.a} /><stop offset=".5" stopColor={k.b} /><stop offset=".86" stopColor={k.c} /></linearGradient>
        <radialGradient id="halo"><stop offset="0" stopColor={sun ? '#fff3d6' : '#dfe6ff'} stopOpacity=".7" /><stop offset="1" stopColor={sun ? '#fff3d6' : '#dfe6ff'} stopOpacity="0" /></radialGradient>
        <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={k.snow} /><stop offset="1" stopColor={k.snow2} /></linearGradient><linearGradient id="mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={k.mid} /><stop offset="1" stopColor={k.near} /></linearGradient></defs>
      <rect y={small ? -90 : 0} width="1600" height={small ? 490 : 400} fill="url(#sky)" />
      {k.dark > .5 && <g>{stars.map(([x, y, r, t], i) => <circle key={i} className="star" cx={x} cy={small ? y * 1.25 - 85 : y} r={r} fill="#fff" style={{ animationDelay: `${t}s` }} opacity={k.dark} />)}</g>}
      <motion.g initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 40, damping: 16, delay: .2 }}><circle cx={ox} cy={oy} r={small ? 74 : 92} fill="url(#halo)" /><circle cx={ox} cy={oy} r="25" fill={sun ? '#fff4da' : '#eef1ff'} />{!sun && <g fill="#c5cdf0" opacity=".7"><circle cx={ox - 8} cy={oy - 6} r="5" /><circle cx={ox + 7} cy={oy + 7} r="3.5" /><circle cx={ox + 9} cy={oy - 9} r="2.4" /></g>}</motion.g>
      <path d="M0 250L120 180L210 222L340 132L470 226L560 184L660 240L800 200L960 246L1080 170L1200 222L1330 142L1460 218L1600 170V400H0Z" fill={k.far} opacity=".75" />
      <g transform={small ? 'translate(868 340) scale(.74) translate(-868 -340)' : undefined}>
      {/* the summit: how far this level has been climbed */}
      <path d="M520 340L650 236L720 190L790 128L868 70L948 138L1010 196L1100 258L1210 340Z" fill="url(#mt)" /><path d="M868 70L948 138L1010 196L960 188L926 214L900 160L880 190L868 70Z" fill={k.near} opacity=".55" /><path d="M868 70L790 128L758 157L792 150L812 172L838 142L858 166L880 140L906 164L930 146L948 138Z" fill={k.snow} opacity=".95" />
      <polyline points={PATH.map(p => p.join()).join(' ')} fill="none" stroke={k.snow} strokeOpacity=".4" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" />
      <motion.polyline points={PATH.map(p => p.join()).join(' ')} fill="none" stroke="#ffd9a0" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: Math.max(.001, pct) }} transition={{ duration: 1.6, delay: .5, ease: [.3, .8, .2, 1] }} />
      <path d="M868 72V34" stroke={k.snow} strokeWidth="3" strokeLinecap="round" /><path className="flag" d="M868 34Q884 28 898 36T926 36V54Q912 60 898 53T868 54Z" fill="#e2566f" /><text x="876" y="48.500" fontSize="11" fill="#fff" fontWeight="700">{lv + 1}</text>
      <motion.g initial={{ x: PATH[0][0], y: PATH[0][1], opacity: 0 }} animate={{ x: cx, y: cy, opacity: 1 }} transition={{ type: 'spring', stiffness: 22, damping: 13, delay: .6 }}><circle r="15" fill="#ffd9a0" opacity=".28" /><path d="M-4.500 0L-1 -9L3.500 0M-1 -9L0 -17M0 -15L6 -11" stroke="#fff" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx=".5" cy="-21" r="4" fill="#fff" /><path d="M6.500 -16V1" stroke="#ffd9a0" strokeWidth="1.700" strokeLinecap="round" /><rect x="-6.500" y="-17.500" width="5" height="8" rx="2" fill="#e2566f" /></motion.g>
      </g>
      <path d="M0 330Q160 290 330 322T660 322Q820 296 980 322T1290 318Q1460 296 1600 324V400H0Z" fill={k.snow2} />
      {(small ? NEAR_PINES : ([[24, 1], [128, .8], [226, 1.1], [322, .74], [430, .9], [540, 1.05], [664, .8], [958, .95], [1068, .8], [1166, 1.1], [1270, .8], [1376, 1], [1478, .8], [1580, 1.1]] as [number, number][]).map(([x, z], i) => [x, z, 344 + (i % 3) * 5] as const)).map(([x, z, y], i) => <g key={i} transform={`translate(${x} ${y}) scale(${z})`}><path d="M0 -58L15 -34H8L21 -15H10L25 4H-25L-10 -15H-21L-8 -34H-15Z" fill={k.pine} /><path d="M0 -58L7 -46L1 -43L-6 -47ZM12 -30L14 -25L4 -22L-4 -29ZM17 -9L19 -5L2 -4L-8 -11Z" fill={k.snow} opacity=".85" /></g>)}
      {houses.map(([x, y, z], i) => { const on = order.indexOf(i) < done; return <g key={i} transform={`translate(${x} ${y}) scale(${z})`}>
        {on && <motion.circle cx="0" cy="-10" r="42" fill="#ffc46b" initial={{ opacity: 0 }} animate={{ opacity: .22 + k.dark * .12 }} transition={{ duration: 1 }} />}
        <rect x="14" y="-48" width="8" height="16" fill={k.pine} />{on && <g className="smoke" fill={k.snow} opacity=".5"><circle cx="18" cy="-54" r="4" /><circle cx="21" cy="-62" r="5.500" style={{ animationDelay: '1.200s' }} /></g>}
        <rect x="-26" y="-24" width="52" height="32" rx="2" fill={k.near} /><path d="M-34 -20L0 -50L34 -20Z" fill={k.snow} /><path d="M0 -50L34 -20H22L0 -41Z" fill={k.snow2} />
        {[-17, 5].map(w => <motion.rect key={w} x={w} y="-16" width="12" height="12" rx="1.500" initial={false} animate={{ fill: on ? '#ffd37e' : k.pine }} transition={{ duration: .7 }} />)}<path d="M-11 -16V-4M-17 -10H-5M11 -16V-4M5 -10H17" stroke={k.near} strokeWidth="1.300" /></g> })}
      <path d="M0 352Q200 330 420 350T860 346T1260 350T1600 340V400H0Z" fill="url(#gr)" />
    </svg>
    {winter && <div className="flakes" aria-hidden>{flakes.map(([x, t, dl, r], i) => <i key={i} style={{ left: `${x}%`, width: r, height: r, animationDuration: `${t}s`, animationDelay: `-${dl}s` }} />)}</div>}
    {hb.length > 0 && <div className="bulbs"><svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden><polyline fill="none" stroke="rgb(255 255 255 / .42)" strokeWidth="1.300" vectorEffect="non-scaling-stroke" points={Array.from({ length: 101 }, (_, i) => `${i * 10},${wire(i / 100)}`).join(' ')} /></svg>
      {hb.map((b, i) => { const t = (i + .5) / hb.length, on = !!b.log[d]; return <button key={b.id} className={on ? 'on' : ''} style={{ left: `${t * 100}%`, top: wire(t) }} aria-pressed={on} aria-label={b.title} onPointerEnter={() => setTip(b.id)} onPointerLeave={() => setTip(null)} onClick={() => toggleHabit(b.id, d)}><motion.span animate={{ scale: on ? [1, 1.5, 1] : 1 }} transition={{ duration: .45 }} /><AnimatePresence>{tip === b.id && <motion.em initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{b.title}</motion.em>}</AnimatePresence></button> })}</div>}
  </div>
}
