import { useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { User, Orbit, Grid3x3, Palette, Download, Upload, Activity, SlidersHorizontal } from 'lucide-react'
import { useS, mut, act, dayOf, dayScore, exportData, hydrate, type State } from '../store'
import { Card, Btn, Num, Field, Input, NumIn, Seg, Columns, soft , Title, SaveBtn } from '../ui'
import { today, addDays, dow, fmt, lastDays, DAYS, clamp } from '../lib/date'
import { LookSheet, LOOKS } from '../look'
import { Target } from './food'
import { DayLog, WeeklyCard } from './history'
import { DevicesCard } from './devices'
import { platform } from '../bridge'
import { unpackPhotos } from '../photo'

export function Me() {
  const s = useS(), p = s.profile, [look, setLook] = useState(false), [tg, setTg] = useState(false), file = useRef<HTMLInputElement>(null)
  const up = (x: Partial<typeof p>) => mut(s => { Object.assign(s.profile, x) })
  const load = async (f?: File) => { if (!f) return; try { const j = JSON.parse(await f.text()); if (!j || !Array.isArray(j.tasks) || !j.profile) throw 0; const { photos, ...rest } = j; if (photos) await unpackPhotos(photos); act('Yedek yüklendi', s => { Object.assign(s, hydrate(rest)) }) } catch { act('Bu dosya geçerli bir yedek değil', () => {}) } if (file.current) file.current.value = '' }
  const [met, setMet] = useState<'focus' | 'sleep' | 'water'>('focus')
  const M = { focus: ['dk', p.focus], sleep: ['saat', p.sleep], water: ['bardak', p.water] } as const
  return (
    <div className="page"><div className="ph"><Title>{p.name || 'Ben'}</Title><div className="acts"><Btn icon={Palette} kind="solid" onClick={() => setLook(true)}>Görünüm: {LOOKS.find(l => l.id === s.ui.look)?.l}</Btn></div></div>
      <div className="bento">
        <DayLog i={0} />
        <Card className="s5 wheelc" title="Hayat çarkı" icon={Orbit} right="noktayı sürükle"><Wheel v={s.wheel} /></Card>
        <Card className="s7" title="Alanların" icon={SlidersHorizontal} right="0 ile 10 arası" i={1}><div className="wsl">{Object.entries(s.wheel).map(([k, v]) => <label key={k}><span>{k}<b><Num v={v} /></b></span><div className="ten">{Array.from({ length: 10 }, (_, i) => <motion.i key={i} className={i < v ? 'on' : ''} animate={{ scaleY: i === v - 1 ? 1.35 : 1 }} transition={soft} />)}<input type="range" min={0} max={10} value={v} aria-label={k} onChange={e => mut(s => { s.wheel[k] = +e.target.value })} /></div></label>)}</div></Card>
        <Card className="s12" title="Yılın dokusu" icon={Grid3x3} right="parlak gün, dolu gün" i={2}><Heat s={s} /></Card>
        <Card className="s7" title="Son 14 gün" icon={Activity} right={<Seg id="met" value={met} onChange={setMet} items={[{ v: 'focus', l: 'Odak' }, { v: 'sleep', l: 'Uyku' }, { v: 'water', l: 'Su' }]} />} i={3}><Columns key={met} data={lastDays(14).map(d => ({ l: DAYS[dow(d)], v: dayOf(s, d)[met], full: fmt(d, { day: 'numeric', month: 'long' }), now: d === today() }))} goal={M[met][1]} unit={M[met][0]} h={130} /></Card>
        <WeeklyCard i={4} />
        <DevicesCard i={5} />
        <Card className={platform === 'web' ? 's12' : 's7'} title="Bilgilerim" icon={User} i={6}><div className="form">
          <Field label="Adım"><Input value={p.name} onChange={e => up({ name: e.target.value })} /></Field>
          <div className="three"><Field label="Su"><NumIn v={p.water} max={30} on={n => up({ water: Math.max(1, Math.round(n)) })} suffix="bardak" /></Field><Field label="Uyku"><NumIn v={p.sleep} max={12} on={n => up({ sleep: n || 8 })} suffix="sa" /></Field><Field label="Odak"><NumIn v={p.focus} max={900} on={n => up({ focus: Math.max(1, Math.round(n)) })} suffix="dk" /></Field></div>
          <div className="three"><Field label="Yaş"><NumIn v={p.age} max={110} on={age => up({ age: Math.round(age) })} /></Field><Field label="Boy"><NumIn v={p.height} max={250} on={height => up({ height })} suffix="cm" /></Field><Field label="Kilo"><NumIn v={p.weight} max={400} on={weight => up({ weight })} suffix="kg" /></Field></div>
          <div className="acts"><SaveBtn /><Btn onClick={() => setTg(true)}>Kalori hedefim</Btn><Btn icon={Download} onClick={exportData}>Yedek al</Btn><Btn icon={Upload} onClick={() => file.current?.click()}>Yedek yükle</Btn><input ref={file} type="file" accept="application/json,.json" hidden onChange={e => load(e.target.files?.[0])} /></div>
          <p className="note">Kayıtların bu cihazda durur. Dışarı yalnız senin açtıkların çıkar: haftalık mail, posta okuma ve şarkı sözü araması.</p></div></Card>
      </div>
      <LookSheet open={look} onClose={() => setLook(false)} /><Target open={tg} onClose={() => setTg(false)} />
    </div>
  )
}

function Wheel({ v }: { v: Record<string, number> }) {
  const ks = Object.keys(v), n = ks.length, R = 92, c = 150, ref = useRef<SVGSVGElement>(null), [g, setG] = useState<string | null>(null)
  const pt = (i: number, r: number) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [c + Math.cos(a) * r, c + Math.sin(a) * r] }
  const drag = (k: string, i: number, e: React.PointerEvent) => { const b = ref.current!.getBoundingClientRect(), q = 340 / b.width, x = (e.clientX - b.left) * q - 20 - c, y = (e.clientY - b.top) * q + 4 - c, a = -Math.PI / 2 + (i / n) * Math.PI * 2; const r = clamp(Math.round(((x * Math.cos(a) + y * Math.sin(a)) / R) * 10), 0, 10); if (r !== v[k]) mut(s => { s.wheel[k] = r }) }
  const low = ks.reduce((a, k) => v[k] < v[a] ? k : a, ks[0]), same = ks.every(k => v[k] === v[low])
  return <><svg ref={ref} viewBox="-20 4 340 292" className="wheel" aria-label="Hayat çarkı">
    {[2.5, 5, 7.5, 10].map(r => <polygon key={r} className="web" points={ks.map((_, i) => pt(i, R * r / 10).join(',')).join(' ')} />)}{ks.map((k, i) => <line key={k} className="web" x1={c} y1={c} x2={pt(i, R)[0]} y2={pt(i, R)[1]} />)}
    <motion.polygon className="area" initial={{ points: ks.map(() => `${c},${c}`).join(' ') }} animate={{ points: ks.map((k, i) => pt(i, R * v[k] / 10).map(z => z.toFixed(1)).join(',')).join(' ') }} transition={g ? { duration: .08 } : soft} />
    {ks.map((k, i) => { const [x, y] = pt(i, R * v[k] / 10), [lx, ly] = pt(i, R + 24); return <g key={k}><text x={lx} y={ly + 4} textAnchor={Math.abs(lx - c) < 12 ? 'middle' : lx > c ? 'start' : 'end'} dx={Math.abs(lx - c) < 12 ? 0 : lx > c ? -10 : 10}>{k} <tspan>{v[k]}</tspan></text>
      <circle cx={x} cy={y} r={20} fill="transparent" style={{ cursor: 'grab', touchAction: 'none' }} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setG(k) }} onPointerMove={e => g === k && drag(k, i, e)} onPointerUp={() => setG(null)} onPointerCancel={() => setG(null)} /><motion.circle className="knob" initial={{ cx: c, cy: c }} animate={{ cx: x, cy: y, r: g === k ? 8 : 5 }} transition={g ? { duration: .08 } : soft} /></g> })}
  </svg><p className="sub ctr">{same ? 'Noktaları çek, dengeni gör.' : <>Şu an en düşük: <b>{low}</b>. Oradan başla.</>}</p></>
}

function Heat({ s }: { s: State }) {
  const t = today(), y = t.slice(0, 4), [h, setH] = useState<string | null>(null)
  const start = addDays(`${y}-01-01`, -dow(`${y}-01-01`)), cells = Array.from({ length: 53 * 7 }, (_, i) => addDays(start, i)).filter(d => d <= `${y}-12-31` || dow(d) > 0)
  const pct = useMemo(() => { const m = new Map<string, number>(); const act = new Set([...Object.keys(s.days), ...Object.keys(s.journal), ...s.habits.flatMap(x => Object.keys(x.log)), ...s.tasks.filter(x => x.done && x.doneAt).map(x => x.doneAt!), ...s.events.flatMap(e => Object.keys(e.done))]); act.forEach(d => { if (d.startsWith(y) && d <= t) m.set(d, Math.max(.12, dayScore(s, d).pct)) }); return m }, [s.days, s.journal, s.habits, s.tasks, s.events])
  return <><div className="heatw"><div className="heat" onPointerLeave={() => setH(null)}>{cells.map(d => <i key={d} data-out={d.startsWith(y) ? undefined : ''} className={d === t ? 'now' : d > t ? 'fut' : ''} style={pct.has(d) ? { '--p': pct.get(d) } as React.CSSProperties : undefined} data-on={pct.has(d) || undefined} onPointerEnter={() => setH(d)} />)}</div></div>
    <p className="sub">{h && h.startsWith(y) ? <><b>{fmt(h, { day: 'numeric', month: 'long' })}</b>: {pct.has(h) ? `%${Math.round(dayScore(s, h).pct * 100)} tamam` : 'kayıt yok'}</> : `${pct.size} gün işlendi.`}</p></>
}
