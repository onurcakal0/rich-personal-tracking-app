import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Plus, Trash2, Target, CalendarHeart } from 'lucide-react'
import { useS, mut, act, areaPct, goalPct, stampGoal, type Area, type Goal } from '../store'
import { Card, Btn, Sheet, Field, Input, NumIn, Check, Adder, Bar, Grow, Num, Ring, useLit, soft, Title, SaveBtn } from '../ui'
import { VisionBoard } from './calm'
import { today, diffDays, uid, nf } from '../lib/date'

export function Year() {
  const s = useS(), [open, setOpen] = useState<string | null>(null), [goal, setGoal] = useState<string | null>(null)
  const box = useRef<HTMLDivElement>(null), [sz, setSz] = useState([0, 0]), lit = useLit()
  useLayoutEffect(() => { const o = new ResizeObserver(([e]) => setSz([e.contentRect.width, e.contentRect.height])); o.observe(box.current!); return () => o.disconnect() }, [])
  const [W, H] = sz, area = s.areas.find(a => a.id === open)
  const t = today(), before = t < '2027-01-01', n = before ? diffDays(t, '2027-01-01') : Math.max(0, 365 - diffDays('2027-01-01', t))
  const goals = s.areas.flatMap(a => a.goals.map(g => ({ a, g }))), avg = goals.length ? goals.reduce((x, y) => x + goalPct(y.g), 0) / goals.length : 0
  const g = goals.find(x => x.g.id === goal)
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && !goal && setOpen(null); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [goal])
  const month = new Date().getMonth(), inYear = t.startsWith('2027')
  return (
    <div className="page">
      <motion.section ref={lit} className="card map" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="map-h"><AnimatePresence mode="wait"><motion.div key={open ?? 'x'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .16 }}>
          {area ? <><Btn icon={ArrowLeft} label="Tüm alanlar" onClick={() => setOpen(null)}>{W < 640 ? undefined : 'Tüm alanlar'}</Btn><input className="bare lg" value={area.title} aria-label="Alan adı" onChange={e => mut(s => { s.areas.find(a => a.id === area.id)!.title = e.target.value })} /><Btn icon={Trash2} label="Alanı sil" onClick={() => { act(`${area.title} silindi`, s => { s.areas = s.areas.filter(a => a.id !== area.id) }); setOpen(null) }} /></> : <Title>2027</Title>}</motion.div></AnimatePresence>
          <p hidden={!!area && W < 640}><b><Num v={n} /></b> gün {before ? 'sonra başlıyor' : 'kaldı'}</p></div>
        <div className="map-b" ref={box}>{W > 0 && <AnimatePresence mode="wait">{area ? <Branch key={area.id} a={area} W={W} H={H} onGoal={setGoal} /> : <Orbit key="orbit" W={W} H={H} onOpen={setOpen} />}</AnimatePresence>}</div>
      </motion.section>
      <div className="bento">
        <Card className="s8" title="Hedefler" icon={Target} right={goals.length ? `ortalama %${Math.round(avg * 100)}` : undefined} i={2}>
          {goals.length ? <div className="gl">{goals.map(({ a, g }) => <button key={g.id} onClick={() => setGoal(g.id)}><Ring pct={goalPct(g)} size={48} w={5}><small>{Math.round(goalPct(g) * 100)}</small></Ring><span className="gr"><b>{g.title}</b><small>{a.title}{g.target > 0 ? `, ${nf(g.current, 1)}/${nf(g.target, 1)} ${g.unit}` : g.steps.length ? `, ${g.steps.filter(x => x.done).length}/${g.steps.length} adım` : ', adım ekle'}</small></span></button>)}</div> : <p className="sub">Haritada bir alana dokun, ilk hedefini dalına as.</p>}</Card>
        <Card className="s4" title="Yılın ayları" icon={CalendarHeart} i={3}><div className="months">{['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'].map((m, i) => { const p = !inYear ? 0 : i < month ? 1 : i === month ? new Date().getDate() / 30 : 0; return <div key={m}><span><motion.i initial={{ height: 0 }} animate={{ height: `${Math.min(1, p) * 100}%` }} transition={{ ...soft, delay: i * .04 }} /></span><small>{m}</small></div> })}</div><p className="sub">{before ? '1 Ocak’ta dolmaya başlar.' : 'Geçen zaman.'}</p></Card>
      </div>
      <div className="bento"><VisionBoard i={4} /></div>
      <GoalSheet x={g} onClose={() => setGoal(null)} />
    </div>
  )
}

function Orbit({ W, H, onOpen }: { W: number; H: number; onOpen: (id: string) => void }) {
  const areas = useS(s => s.areas), title = useS(s => s.focusTitle), [hov, setHov] = useState<string | null>(null)
  const small = W < 640, C = small ? 116 : 172, cx = W / 2, cy = H / 2, n = areas.length + 1
  const D = Math.min(small ? 88 : 132, (Math.PI * (Math.min(H, W) - 140)) / n * .92)
  const rx = Math.min(W / 2 - D / 2 - 8, small ? 999 : 400), ry = H / 2 - D / 2 - 18
  const nodes = [...areas, null].map((a, i) => { const an = -Math.PI / 2 + (i / n) * Math.PI * 2; return { a, x: Math.cos(an) * rx, y: Math.sin(an) * ry } })
  return (
    <motion.div className="orbit" exit={{ opacity: 0, scale: 1.12 }} transition={{ duration: .22 }}>
      <svg width={W} height={H}>{nodes.map(({ a, x, y }, i) => { const L = Math.hypot(x, y) || 1, s = C / 2 + 8, e = L - D / 2 - 6; return <motion.line key={a?.id ?? 'add'} className={`spoke ${hov === a?.id ? 'hot' : ''}`} x1={cx + (x / L) * s} y1={cy + (y / L) * s} x2={cx + (x / L) * e} y2={cy + (y / L) * e} initial={{ opacity: 0 }} animate={{ opacity: a ? 1 : .35 }} transition={{ delay: .25 + i * .05 }} /> })}</svg>
      <motion.div className="sun" style={{ width: C, height: C, left: cx - C / 2, top: cy - C / 2 }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 210, damping: 19 }}>
        <Grow value={title} maxLength={36} aria-label="Yılın odağı" onChange={e => mut(s => { s.focusTitle = e.target.value.replace(/\n/g, '') })} /></motion.div>
      {nodes.map(({ a, x, y }, i) => (
        <motion.div key={a?.id ?? 'add'} className="planet-w" style={{ left: cx - D / 2, top: cy - D / 2, width: D, height: D }} initial={{ x: 0, y: 0, scale: .2, opacity: 0 }} animate={{ x, y, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 130, damping: 15, delay: .12 + i * .055 }}>
          {a ? <motion.button className="planet" onPointerEnter={() => setHov(a.id)} onPointerLeave={() => setHov(null)} onFocus={() => setHov(a.id)} onBlur={() => setHov(null)} whileHover={{ scale: 1.07 }} whileTap={{ scale: .95 }} onClick={() => onOpen(a.id)}>
            <svg className="pr" viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r="48" className="ring-t" /><motion.circle cx="50" cy="50" r="48" className="ring-f" pathLength={1} strokeDasharray="1" initial={{ strokeDashoffset: 1 }} animate={{ strokeDashoffset: 1 - areaPct(a), opacity: areaPct(a) ? 1 : 0 }} transition={{ duration: .9, delay: .5 }} /></svg>
            <span className="badge">{a.goals.length}</span>
            <AnimatePresence>{hov === a.id && [-3, -2, -1, 0, 1, 2, 3].map(k => { const q = -Math.PI / 2 + k * .24, r = D / 2 + 13; return <motion.i key={k} className="crown" initial={{ x: 0, y: 0, scale: 0 }} animate={{ x: Math.cos(q) * r, y: Math.sin(q) * r, scale: 1 }} exit={{ scale: 0, x: 0, y: 0, transition: { duration: .12 } }} transition={{ type: 'spring', stiffness: 380, damping: 17, delay: Math.abs(k) * .018 }} /> })}</AnimatePresence>
            <b>{a.title}</b><small>{a.goals.length ? `${a.goals.length} hedef` : 'Aç ve başla'}</small></motion.button>
            : <motion.button className="planet add" whileHover={{ scale: 1.07 }} whileTap={{ scale: .95 }} onClick={() => { const id = uid(); mut(s => { s.areas.push({ id, title: 'Yeni alan', goals: [] }) }); onOpen(id) }}><Plus size={20} /><small>Alan ekle</small></motion.button>}
        </motion.div>))}
    </motion.div>
  )
}

/** Goals branch left and right of the area, steps hang off their goal. */
function Branch({ a, W, H, onGoal }: { a: Area; W: number; H: number; onGoal: (id: string) => void }) {
  const small = W < 640, C = small ? 96 : 140, cx = small && a.goals.length ? C / 2 + 14 : W / 2
  const sides = small ? [a.goals] : [a.goals.filter((_, i) => i % 2 === 0), a.goals.filter((_, i) => i % 2 === 1)]
  const rows = (g: Goal) => Math.max(1, Math.min(4, g.steps.length)), RH = 40
  const gw = small ? W - C - 54 : Math.min(200, W * .19), sw = Math.min(170, W * .17)
  const pos = sides.flatMap((l, si) => {
    const dir = si ? -1 : 1, tot = l.reduce((x, g) => x + rows(g) * RH + 14, -14); let y = H / 2 - tot / 2
    return l.map(g => { const h = rows(g) * RH, r = { g, dir, y: y + h / 2, x: cx + dir * (C / 2 + (small ? 22 : 56)) }; y += h + 14; return r })
  })
  const need = Math.max(H, ...sides.map(l => l.reduce((x, g) => x + rows(g) * RH + 14, 60)))
  const off = (need - H) / 2
  const curve = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`
  return (
    <motion.div className="branch" exit={{ opacity: 0, scale: .9 }} transition={{ duration: .2 }}><div style={{ height: need, position: 'relative' }}>
      <svg width={W} height={need}>{pos.map(({ g, dir, x, y }, i) => <g key={g.id}><motion.path className="twig" d={curve(cx + dir * C / 2, need / 2, x, y + off)} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .45, delay: .15 + i * .06 }} />
        {!small && g.steps.slice(0, 4).map((st, j) => <motion.path key={st.id} className="twig" d={curve(x + dir * gw, y + off, x + dir * (gw + 34), y + off + (j - (rows(g) - 1) / 2) * RH)} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .35, delay: .4 + i * .06 + j * .04 }} />)}</g>)}</svg>
      <motion.div className="sun sm" style={{ width: C, height: C, left: cx - C / 2, top: need / 2 - C / 2 }} initial={{ scale: .5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 210, damping: 18 }}><b>{a.title}</b><small>%{Math.round(areaPct(a) * 100)}</small></motion.div>
      {pos.map(({ g, dir, x, y }, i) => <div key={g.id}>
        <motion.button className="leaf" style={{ top: y + off - 19, width: gw, ...(dir > 0 ? { left: x } : { left: x - gw }) }} initial={{ opacity: 0, x: -dir * 60, scale: .7 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ ...soft, delay: .15 + i * .06 }} onClick={() => onGoal(g.id)}><i style={{ width: `${goalPct(g) * 100}%` }} /><span>{g.title}</span></motion.button>
        {!small && g.steps.slice(0, 4).map((st, j) => { const last = j === 3 && g.steps.length > 4; return <motion.button key={st.id} className={`leaf st ${st.done && !last ? 'on' : ''}`} style={{ width: sw, top: y + off + (j - (rows(g) - 1) / 2) * RH - 15, ...(dir > 0 ? { left: x + gw + 34 } : { left: x - gw - 34 - sw }) }} initial={{ opacity: 0, x: -dir * 30 }} animate={{ opacity: 1, x: 0 }} transition={{ ...soft, delay: .4 + i * .06 + j * .04 }} onClick={() => last ? onGoal(g.id) : mut(s => { const q = s.areas.find(z => z.id === a.id)!.goals.find(z => z.id === g.id)!.steps.find(z => z.id === st.id)!; q.done = !q.done; q.at = q.done ? today() : undefined; stampGoal(s.areas.find(z => z.id === a.id)!.goals.find(z => z.id === g.id)!) })}><span>{last ? `+${g.steps.length - 3} adım daha` : st.t}</span></motion.button> })}
      </div>)}
      </div>
      <div className="map-add"><Adder placeholder={`${a.title} için hedef yaz`} onAdd={title => mut(s => { s.areas.find(z => z.id === a.id)!.goals.push({ id: uid(), title, unit: '', target: 0, current: 0, steps: [] }) })} /></div>
    </motion.div>
  )
}

function GoalSheet({ x, onClose }: { x?: { a: Area; g: Goal }; onClose: () => void }) {
  const keep = useRef(x); if (x) keep.current = x
  const c = keep.current; if (!c) return null
  const { a, g } = c, ed = (fn: (y: Goal) => void) => mut(s => { const y = s.areas.find(z => z.id === a.id)?.goals.find(z => z.id === g.id); if (y) { fn(y); stampGoal(y) } })
  return <Sheet open={!!x} onClose={onClose} title={a.title}><div className="form">
    <Input className="lg" value={g.title} onChange={e => ed(y => { y.title = e.target.value })} aria-label="Hedef" />
    <div className="res"><b className="xl"><Num v={Math.round(goalPct(g) * 100)} />%</b><div className="gr"><Bar pct={goalPct(g)} h={10} /></div></div>
    <div className="three"><Field label="Şu an"><NumIn v={g.current} max={1e9} on={n => ed(y => { y.current = n })} /></Field><Field label="Hedef sayı" hint="Boşsa adımlar sayılır"><NumIn v={g.target} max={1e9} on={n => ed(y => { y.target = n })} /></Field><Field label="Birim"><Input value={g.unit} placeholder="kg, ₺, kitap" onChange={e => ed(y => { y.unit = e.target.value })} /></Field></div>
    <ul className="rows">{g.steps.map(st => <li key={st.id} className={st.done ? 'off' : ''}><Check on={st.done} label={st.t} onClick={() => ed(y => { const q = y.steps.find(z => z.id === st.id)!; q.done = !q.done; q.at = q.done ? today() : undefined })} /><span className="gr">{st.t}</span><Btn kind="bare" icon={Trash2} label="Adımı sil" onClick={() => ed(y => { y.steps = y.steps.filter(z => z.id !== st.id) })} /></li>)}</ul>
    <Adder placeholder="Adım ekle" onAdd={t => ed(y => { y.steps.push({ id: uid(), t, done: false }) })} />
    <div className="acts"><SaveBtn onDone={onClose} /><Btn icon={Trash2} onClick={() => { onClose(); act('Hedef silindi', s => { const z = s.areas.find(z => z.id === a.id)!; z.goals = z.goals.filter(y => y.id !== g.id) }) }}>Hedefi sil</Btn></div></div></Sheet>
}
