import { useEffect, useMemo, useRef, useState } from 'react'
import { create } from 'zustand'
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useS, mut, fromSync, chime } from './store'
import { TIERS, dayXP, freeze, level, recordDays, tierOf, titleOf, totalXP } from './lib/xp'
import { addDays, lastDays, nf, today, uid } from './lib/date'
import { Num, spring } from './ui'
import { go } from './App'

export const useXP = () => { const s = useS(); return useMemo(() => { const xp = totalXP(s); return { xp, ...level(xp), day: dayXP(s, today()) } }, [s]) }

/** Badge that grows with the tier: more sides, then a second ring, rays, laurels and a crown. */
export function Emblem({ lv, size = 44, live }: { lv: number; size?: number; live?: boolean }) {
  const t = tierOf(lv), [a, b] = TIERS[t].c, id = `em${t}${size}`, n = 5 + Math.floor(t / 2)
  const poly = (r: number, k = n, off = -90) => Array.from({ length: k }, (_, i) => { const q = (off + i * 360 / k) * Math.PI / 180; return `${(50 + Math.cos(q) * r).toFixed(1)},${(50 + Math.sin(q) * r).toFixed(1)}` }).join(' ')
  const step = (lv - 1) % 6
  return (
    <svg className={`emblem ${live ? 'live' : ''}`} viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <defs><linearGradient id={id} x1=".1" y1="0" x2=".8" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient><linearGradient id={id + 'r'} x1=".8" y1="1" x2=".1" y2="0"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      {t >= 5 && <g className="em-rays">{Array.from({ length: 24 }, (_, i) => <line key={i} x1="50" y1={i % 2 ? 4 : 0} x2="50" y2="9" stroke={a} strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${i * 15} 50 50)`} opacity={i % 2 ? .5 : .95} />)}</g>}
      <polygon points={poly(38)} fill={`url(#${id})`} stroke={a} strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={poly(31)} fill={`url(#${id}r)`} strokeLinejoin="round" />
      {t >= 3 && <polygon points={poly(26, n, 90)} fill="none" stroke={a} strokeWidth="1.2" opacity=".55" />}
      <path d="M50 27L57 50L50 73L43 50Z" fill={a} opacity=".95" /><path d="M50 27L57 50L50 50Z" fill={b} opacity=".45" /><path d="M50 73L43 50L50 50Z" fill={b} opacity=".45" />
      {t >= 2 && <path d="M28 50L46 46.500L46 53.500ZM72 50L54 46.500L54 53.500Z" fill={a} opacity=".8" />}
      {t >= 7 && <path d="M36 17L40 6L46 13L50 3L54 13L60 6L64 17Z" fill={`url(#${id})`} stroke={a} strokeWidth="1" strokeLinejoin="round" />}
      {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={35 + i * 6} cy="93" r="2" fill={i <= step ? a : 'currentColor'} opacity={i <= step ? 1 : .22} />)}
    </svg>
  )
}

/* Watches the store: any local change that earns XP bursts from where it was tapped, and a new level takes the stage. */
type Burst = { id: string; x: number; y: number; n: number }
const useGame = create<{ bursts: Burst[]; up: { from: number; to: number } | null }>()(() => ({ bursts: [], up: null }))
const at = { x: 0, y: 0 }
addEventListener('pointerdown', e => { at.x = e.clientX; at.y = e.clientY }, true)
export const showLevelUp = (from: number, to: number) => useGame.setState({ up: { from, to } })

export function Game({ ready }: { ready: boolean }) {
  const { bursts, up } = useGame(), last = useRef<{ xp: number; lv: number; d: string } | null>(null)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const close = (days: string[]) => { const f = freeze(useS.getState(), days); if (f.length) mut(s => f.forEach(([d, n]) => { s.xpLog[d] = n })) }
    close(recordDays(useS.getState()))
    const read = () => { const xp = totalXP(useS.getState()); return { xp, lv: level(xp).lv, d: today() } }
    last.current = read()
    const off = useS.subscribe((s, p) => {
      if (s.timer !== p.timer && s.days === p.days) return
      clearTimeout(timer); timer = setTimeout(() => close(lastDays(21, addDays(today(), -1))), 4000)
      const n = read(), o = last.current!; last.current = n
      if (fromSync() || n.d !== o.d || n.xp <= o.xp) return
      const b = { id: uid(), x: at.x || innerWidth / 2, y: at.y || innerHeight / 2, n: n.xp - o.xp }
      useGame.setState(g => ({ bursts: [...g.bursts.slice(-4), b] })); setTimeout(() => useGame.setState(g => ({ bursts: g.bursts.filter(x => x.id !== b.id) })), 1500)
      if (n.lv > o.lv) setTimeout(() => showLevelUp(o.lv, n.lv), 650)
    })
    return () => { off(); clearTimeout(timer) }
  }, [])
  return <>
    <div className="bursts" aria-live="polite"><AnimatePresence>{bursts.map(b => <BurstView key={b.id} b={b} />)}</AnimatePresence></div>
    <AnimatePresence>{up && ready && <LevelUp key={up.to} {...up} onClose={() => useGame.setState({ up: null })} />}</AnimatePresence>
  </>
}

function BurstView({ b }: { b: Burst }) {
  const r = document.getElementById('lvchip')?.getBoundingClientRect(), tx = r ? r.left + r.width / 2 : b.x, ty = r ? r.top + r.height / 2 : 0
  return <motion.div className="burst" style={{ left: b.x, top: b.y }} initial={{ opacity: 0, scale: .4, x: '-50%', y: 0 }} animate={{ opacity: [0, 1, 1, 0], scale: [.4, 1.15, 1, .3], x: ['-50%', '-50%', '-50%', `calc(-50% + ${tx - b.x}px)`], y: [0, -46, -52, ty - b.y] }} transition={{ duration: 1.25, times: [0, .18, .55, 1], ease: 'easeInOut' }}>
    +{b.n} XP{[0, 1, 2, 3, 4, 5].map(i => <motion.i key={i} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(i * 1.05) * 44, y: Math.sin(i * 1.05) * 32, opacity: 0 }} transition={{ duration: .7, delay: .12, ease: 'easeOut' }} />)}</motion.div>
}

function LevelUp({ from, to, onClose }: { from: number; to: number; onClose: () => void }) {
  const newTier = tierOf(to) !== tierOf(from), t = TIERS[tierOf(to)], still = useReducedMotion(), [show, setShow] = useState(from)
  useEffect(() => { chime(); const a = setTimeout(() => setShow(to), 650), b = setTimeout(onClose, newTier ? 6500 : 4600), k = (e: KeyboardEvent) => { e.stopPropagation(); onClose() }; addEventListener('keydown', k, true); return () => { clearTimeout(a); clearTimeout(b); removeEventListener('keydown', k, true) } }, [])
  const title = titleOf(to)
  return (
    <motion.div className="lvup" role="alertdialog" aria-label={`Seviye ${to}: ${title}`} onClick={onClose} initial={{ clipPath: 'circle(0% at 50% 50%)' }} animate={{ clipPath: 'circle(125% at 50% 50%)' }} exit={{ opacity: 0 }} transition={{ duration: .85, ease: [.76, 0, .18, 1] }}>
      {!still && Array.from({ length: 34 }, (_, i) => { const q = i * 2.399, r = 180 + (i % 7) * 62; return <motion.i key={i} style={{ background: t.c[i % 2] }} initial={{ x: 0, y: 0, scale: 0, opacity: 1 }} animate={{ x: Math.cos(q) * r, y: Math.sin(q) * r * .72, scale: [0, 1.4, .5], opacity: [1, 1, 0], rotate: i * 40 }} transition={{ duration: 2.1, delay: .7 + (i % 5) * .05, ease: [.1, .8, .3, 1] }} /> })}
      <motion.div initial={{ scale: .2, rotate: -140, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 12, delay: .3 }}><Emblem lv={to} size={190} live /></motion.div>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .5 }}>{newTier ? `${t.n} kademesi açıldı` : 'Seviye atladın'}</motion.p>
      <div className="lvup-n"><Num v={show} /></div>
      <h1 aria-hidden>{[...title].map((c, i) => <span key={i}><motion.b initial={{ y: '115%' }} animate={{ y: '0%' }} transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 1 + i * .045 }}>{c === ' ' ? '\u00a0' : c}</motion.b></span>)}</h1>
      <motion.small initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.7 }}>Sıradaki unvan: {titleOf(to + 1)}</motion.small>
    </motion.div>
  )
}

export function LevelChip() {
  const { lv, pct, xp } = useXP()
  return <button id="lvchip" className="lvchip" onClick={() => go('level')} aria-label={`Seviye ${lv}, ${titleOf(lv)}, ${nf(xp)} XP`} title={`${titleOf(lv)}, ${nf(xp)} XP`}>
    <svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="20" className="ring-t" /><motion.circle cx="22" cy="22" r="20" className="ring-f" pathLength={1} strokeDasharray="1" initial={false} animate={{ strokeDashoffset: 1 - pct }} transition={{ type: 'spring', stiffness: 60, damping: 15 }} /></svg><b><Num v={lv} /></b></button>
}

/** Member card that tilts toward the pointer and catches the light. */
export function MemberCard() {
  const name = useS(s => s.profile.name), first = useS(s => Object.keys(s.xpLog).sort()[0]), { lv, xp } = useXP(), t = TIERS[tierOf(lv)]
  const mx = useMotionValue(.5), my = useMotionValue(.5), sx = useSpring(mx, { stiffness: 140, damping: 16 }), sy = useSpring(my, { stiffness: 140, damping: 16 })
  const ry = useTransform(sx, [0, 1], [-15, 15]), rx = useTransform(sy, [0, 1], [11, -11]), gx = useTransform(sx, v => `${v * 100}%`), gy = useTransform(sy, v => `${v * 100}%`), shine = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgb(255 255 255 / .17), transparent 60%)`
  return <div className="mcard-w" onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width); my.set((e.clientY - r.top) / r.height) }} onPointerLeave={() => { mx.set(.5); my.set(.5) }}>
    <motion.div className="mcard" style={{ rotateX: rx, rotateY: ry, '--m1': t.c[0], '--m2': t.c[1] } as React.CSSProperties}>
      <motion.i style={{ background: shine }} /><div className="mc-t"><span className="mc-l">RICH</span><small>{t.n} kademesi</small></div>
      <div className="mc-m"><Emblem lv={lv} size={82} live /></div>
      <div className="mc-b"><div><b>{name || 'Adsız'}</b><span>{titleOf(lv)}</span></div><div><small>{nf(xp)} XP{first && `, ${first.slice(0, 4)} üyesi`}</small><em>Sv. {lv}</em></div></div>
    </motion.div></div>
}
