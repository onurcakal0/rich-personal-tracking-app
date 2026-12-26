import { useState } from 'react'
import { AnimatePresence, motion, Reorder, useDragControls } from 'motion/react'
import { Dumbbell, Wand2, PencilRuler, Play, Shuffle, Trash2, Plus, GripVertical, TrendingUp, Trophy, Scale, History, ArrowRight, Search } from 'lucide-react'
import { useS, mut, act, volume, editDay, dayOf, type State } from '../store'
import { Card, Btn, Seg, Sheet, Input, NumIn, Empty, Columns, Line, Num, Field, spring, soft , Title } from '../ui'
import { MUSCLES, scheme, generate, pool, toProg, dayMins, type Cfg, type Equip, type Goal, type ProgDay, type ProgEx } from '../lib/workout'
import { DAYS, DAYS_LONG, dow, today, uid, fmt, nf, weekStart, addDays, relDay } from '../lib/date'
import { fold } from '../lib/foods'
import { startSession } from './session'
import { BodyTab, ExDetail, InfoTab, Library, Presets, progEx, Stars } from './library'
import { LIB, byName, MUS, type Ex } from '../lib/exercises'
import { Figure } from '../figure'

const GOALS: { v: Goal; t: string }[] = [{ v: 'Kas kazan', t: '8-12 tekrar, orta dinlenme' }, { v: 'Güçlen', t: 'Az tekrar, ağır set' }, { v: 'Yağ yak', t: 'Kısa dinlenme, sonda kardiyo' }, { v: 'Kondisyon', t: 'Yüksek tekrar, tempo' }]

export function Sport() {
  const s = useS(), days = s.program.days, t = today()
  const [auto, setAuto] = useState(false), [tab, setTab] = useState<'Program' | 'Kütüphane' | 'Vücut' | 'Bilgi'>('Program')
  const [open, setOpen] = useState<string | null>(() => days.find(d => d.dow === dow(t))?.id ?? days[0]?.id ?? null)
  const manual = () => { const d: ProgDay = { id: uid(), name: `${days.length + 1}. gün`, dow: null, ex: [] }; mut(s => { s.program.days.push(d) }); setOpen(d.id) }
  const cur = days.find(d => d.id === open) ?? days[0]
  return (
    <div className="page">
      <div className="ph"><Title>Spor</Title><Seg id="stab" value={tab} onChange={setTab} items={['Program', 'Kütüphane', 'Vücut', 'Bilgi'] as const} />{tab === 'Program' && <div className="acts"><Btn icon={Wand2} kind="solid" onClick={() => setAuto(true)}>Otomatik hazırla</Btn><Btn icon={PencilRuler} onClick={manual}>Elle gün ekle</Btn></div>}</div>
      <AnimatePresence mode="wait"><motion.div key={tab} className="stab" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: .12 } }}>
      {tab === 'Kütüphane' ? <Library /> : tab === 'Vücut' ? <div className="bento"><BodyTab /></div> : tab === 'Bilgi' ? <div className="bento"><InfoTab /></div> : <>
      <div className="bento">
        <Card className="s8 prog" title={s.program.cfg ? `${s.program.cfg.goal}, haftada ${days.length} gün` : 'Program'} icon={Dumbbell} right={days.length > 0 && <button className="lnk" onClick={() => act('Program temizlendi', s => { s.program = { name: 'Programım', cfg: null, days: [] } })}>Temizle</button>}>
          {!days.length ? <Empty icon={Dumbbell} title="Haftanı kur" text="Hedef, seviye ve ekipmanını seç, program hazır gelsin. Ya da hareketleri tek tek kendin diz."><div className="acts"><Btn kind="solid" icon={Wand2} onClick={() => setAuto(true)}>Otomatik hazırla</Btn><Btn icon={PencilRuler} onClick={manual}>Elle kur</Btn></div></Empty> : <>
            <div className="dtabs">{days.map(d => <button key={d.id} className={d.id === cur?.id ? 'on' : ''} onClick={() => setOpen(d.id)}>{d.id === cur?.id && <motion.span layoutId="dtab" className="seg-p" transition={spring} />}<small>{d.dow === null ? 'Serbest' : DAYS[d.dow]}</small><b>{d.name}</b></button>)}</div>
            <AnimatePresence mode="wait">{cur && <motion.div key={cur.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: .18 }}><DayEdit d={cur} cfg={s.program.cfg} /></motion.div>}</AnimatePresence></>}
        </Card>
        <Side s={s} />
        <Presets onDone={() => setOpen(null)} />
      </div>
      </>}</motion.div></AnimatePresence>
      <AutoSheet open={auto} onClose={() => setAuto(false)} onDone={id => setOpen(id)} />
    </div>
  )
}

function DayEdit({ d, cfg }: { d: ProgDay; cfg: Cfg | null }) {
  const [add, setAdd] = useState(false), [info, setInfo] = useState<Ex | null>(null)
  const ed = (fn: (x: ProgDay) => void) => mut(s => { const x = s.program.days.find(y => y.id === d.id); if (x) fn(x) })
  const taken = useS(s => s.program.days).filter(x => x.id !== d.id).map(x => x.dow)
  return <>
    <div className="dh"><Input className="lg" value={d.name} onChange={e => ed(x => { x.name = e.target.value })} aria-label="Gün adı" />
      <select className="in" aria-label="Haftanın günü" value={d.dow ?? ''} onChange={e => ed(x => { x.dow = e.target.value === '' ? null : +e.target.value })}><option value="">Serbest</option>{DAYS_LONG.map((n, i) => <option key={n} value={i} disabled={taken.includes(i)}>{n}</option>)}</select>
      {d.ex.length > 0 && <Btn kind="solid" icon={Play} onClick={() => startSession(d)}>Başla, {dayMins(d)} dk</Btn>}
      <Btn icon={Trash2} label="Günü sil" onClick={() => act('Gün silindi', s => { s.program.days = s.program.days.filter(x => x.id !== d.id) })} /></div>
    <Reorder.Group axis="y" values={d.ex} onReorder={v => ed(x => { x.ex = v })} className="exl">
      <AnimatePresence initial={false}>{d.ex.map(e => <ExRow key={e.id} e={e} equip={cfg?.equip ?? 'Salon'} used={d.ex.map(x => x.name)} show={setInfo} ed={fn => ed(x => { const y = x.ex.find(y => y.id === e.id); if (y) fn(y) })} del={() => act('Hareket silindi', s => { const x = s.program.days.find(y => y.id === d.id)!; x.ex = x.ex.filter(y => y.id !== e.id) })} />)}</AnimatePresence>
    </Reorder.Group>
    <Btn icon={Plus} onClick={() => setAdd(true)}>Hareket ekle</Btn>
    <ExSheet open={add} onClose={() => setAdd(false)} onPick={x => ed(y => { y.ex.push(x) })} cfg={cfg} have={d.ex.map(x => x.name)} />
    <ExDetail x={info} go={setInfo} onClose={() => setInfo(null)} />
  </>
}

function ExRow({ e, ed, del, equip, used, show }: { e: ProgEx; ed: (fn: (x: ProgEx) => void) => void; del: () => void; equip: Equip; used: string[]; show: (x: Ex) => void }) {
  const c = useDragControls(), info = byName.get(e.name)
  const alts = pool(e.muscle, equip).filter(x => !used.includes(x.n))
  return <Reorder.Item value={e} dragListener={false} dragControls={c} className="ex" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} whileDrag={{ scale: 1.02, zIndex: 5 }}>
    <span className="grab" onPointerDown={x => { x.preventDefault(); c.start(x) }}><GripVertical size={16} /></span>
    {info && <button className="exth" onClick={() => show(info)} aria-label={`${e.name} nasıl yapılır`}><Figure x={info} size={52} /></button>}<div className="gr"><AnimatePresence mode="wait"><motion.b key={e.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .14 }}>{e.name}</motion.b></AnimatePresence><small>{e.muscle}, {e.rest} sn dinlen</small></div>
    <div className="ex-n"><NumIn v={e.sets} max={12} on={n => ed(x => { x.sets = Math.max(1, Math.round(n)) })} suffix="set" aria-label="Set" /><span className="numin"><input className="in" value={e.reps} onChange={v => ed(x => { x.reps = v.target.value })} aria-label="Tekrar" /><em>tekrar</em></span><NumIn v={e.kg} on={n => ed(x => { x.kg = n })} suffix="kg" aria-label="Kilo" /></div>
    <Btn kind="bare" icon={Shuffle} label="Benzeriyle değiştir" disabled={!alts.length} onClick={() => ed(x => { const n = alts[Math.floor(Math.random() * alts.length)]; x.name = n.n; x.kg = 0; if (/sn|dk/.test(x.reps) !== !!n.time) x.reps = toProg(n).reps })} />
    <Btn kind="bare" icon={Trash2} label="Sil" onClick={del} />
  </Reorder.Item>
}

function ExSheet({ open, onClose, onPick, cfg, have }: { open: boolean; onClose: () => void; onPick: (x: ProgEx) => void; cfg: Cfg | null; have: string[] }) {
  const [q, setQ] = useState(''), [m, setM] = useState<string>('Hepsi')
  const l = LIB.filter(x => (m === 'Hepsi' || x.m === m) && fold(`${x.n} ${x.m} ${x.pri.map(p => MUS[p]).join(' ')}`).includes(fold(q)))
  const mk = (n: string, mu: string): ProgEx => ({ id: uid(), name: n, muscle: mu, sets: 3, reps: '10', kg: 0, rest: 90 })
  return <Sheet open={open} onClose={onClose} title="Hareket ekle">
    <div className="srch"><Search size={16} /><input data-first value={q} onChange={e => setQ(e.target.value)} placeholder="Hareket ara ya da kendin yaz" aria-label="Hareket ara" /></div>
    <div className="chips">{['Hepsi', ...MUSCLES].map(x => <button key={x} className={`chip ${x === m ? 'on' : ''}`} onClick={() => setM(x)}>{x}</button>)}</div>
    <ul className="rows pickl">{l.map(x => <li key={x.n}><Figure x={x} size={46} /><button className="gr tx" onClick={() => onPick({ ...progEx(x), ...(cfg && x.cat === 'Kuvvet' && !/sn|dk/.test(progEx(x).reps) ? scheme({ n: x.n, m: x.m as never, e: [], big: x.sec.length > 1 }, cfg.goal, cfg.level) : {}) })}><b>{x.n}</b><small>{x.pri.map(p => MUS[p]).join(', ')}</small></button><Stars n={x.lv} />{have.includes(x.n) ? <em>eklendi</em> : <Plus size={16} />}</li>)}
      {q.trim() && !l.some(x => fold(x.n) === fold(q)) && <li><button className="gr tx" onClick={() => { onPick(mk(q.trim(), m === 'Hepsi' ? 'Kendi' : m)); setQ('') }}><b>“{q.trim()}” ekle</b><small>Kendi hareketin</small></button><Plus size={16} /></li>}</ul>
  </Sheet>
}

function AutoSheet({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (id: string) => void }) {
  const old = useS(s => s.program.cfg)
  const [c, set] = useState<Cfg>(old ?? { goal: 'Kas kazan', level: 'Orta', equip: 'Salon', days: [0, 2, 4], mins: 60 })
  const [prev, setPrev] = useState<ProgDay[] | null>(null)
  const up = (x: Partial<Cfg>) => { set({ ...c, ...x }); setPrev(null) }
  return <Sheet open={open} onClose={onClose} title="Programını hazırla" wide>
    <div className="form">
      <Field label="Hedef"><div className="gsel">{GOALS.map(g => <button type="button" key={g.v} className={c.goal === g.v ? 'on' : ''} aria-pressed={c.goal === g.v} onClick={() => up({ goal: g.v })}><b>{g.v}</b><small>{g.t}</small></button>)}</div></Field>
      <div className="two"><Field label="Seviye"><Seg id="lvl" value={c.level} onChange={v => up({ level: v })} items={['Yeni', 'Orta', 'İleri'] as const} /></Field>
        <Field label="Süre"><Seg id="mins" value={String(c.mins)} onChange={v => up({ mins: +v })} items={['30', '45', '60', '75'].map(v => ({ v, l: `${v} dk` }))} /></Field></div>
      <Field label="Ekipman"><Seg id="eq" value={c.equip} onChange={v => up({ equip: v })} items={['Salon', 'Dambıl', 'Vücut ağırlığı'] as const} /></Field>
      <Field label={`Günler (${c.days.length})`}><div className="dayp">{DAYS.map((d, i) => <button type="button" key={d} className={c.days.includes(i) ? 'on' : ''} aria-pressed={c.days.includes(i)} onClick={() => up({ days: c.days.includes(i) ? c.days.filter(x => x !== i) : [...c.days, i].sort() })}>{d}</button>)}</div></Field>
      <AnimatePresence mode="wait">{prev && <motion.div key={prev[0]?.id} className="gen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{prev.map((d, i) => <motion.div key={d.id} initial={{ opacity: 0, y: 26, rotateX: -35 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ ...soft, delay: i * .07 }}><small>{DAYS_LONG[d.dow!]}, {dayMins(d)} dk</small><b>{d.name}</b><ul>{d.ex.map(e => <li key={e.id}>{e.name}<em>{e.sets}×{e.reps}</em></li>)}</ul></motion.div>)}</motion.div>}</AnimatePresence>
      <div className="acts">{prev ? <><Btn kind="solid" onClick={() => { act('Program hazır', s => { s.program = { name: 'Programım', cfg: c, days: prev } }); onDone(prev[0].id); setPrev(null); onClose() }}>Bunu kullan<ArrowRight size={15} /></Btn><Btn icon={Shuffle} onClick={() => setPrev(generate(c))}>Karıştır</Btn></> : <Btn kind="solid" icon={Wand2} disabled={!c.days.length} onClick={() => setPrev(generate(c))}>Hazırla</Btn>}</div>
      <p className="note">Genel bir başlangıç programı. Ağrı veya sakatlık varsa önce uzmana danış.</p>
    </div>
  </Sheet>
}

function Side({ s }: { s: State }) {
  const t = today(), [all, setAll] = useState(false)
  const weeks = Array.from({ length: 8 }, (_, i) => { const a = addDays(weekStart(t), (i - 7) * 7), b = addDays(a, 6); return { l: fmt(a, { day: 'numeric', month: 'numeric' }), v: s.workouts.filter(w => w.date >= a && w.date <= b).reduce((x, w) => x + volume(w), 0), full: `${fmt(a, { day: 'numeric', month: 'short' })} haftası`, now: i === 7 } })
  const pr = new Map<string, { kg: number; reps: number; date: string }>()
  for (const w of s.workouts) for (const x of w.sets) { const p = pr.get(x.ex); if (x.kg > 0 && (!p || x.kg > p.kg || (x.kg === p.kg && x.reps > p.reps))) pr.set(x.ex, { ...x, date: w.date }) }
  const ws = Object.entries(s.days).filter(([, d]) => d.weight).sort((a, b) => a[0].localeCompare(b[0])).slice(-40).map(([d, x]) => ({ l: fmt(d, { day: 'numeric', month: 'short' }), v: x.weight }))
  const wk = s.workouts.filter(w => w.date >= weekStart(t)).length
  return <>
    <div className="s4 stack">
      <Card title="Bu hafta" icon={TrendingUp} right="kaldırılan kg" i={1}><div className="big"><Num v={wk} /><small>/{s.program.days.length || '–'} antrenman</small></div><Columns data={weeks} unit="kg" h={90} fmtV={n => nf(n)} /></Card>
      <Card title="Kilo" icon={Scale} right={<span className="wgt"><NumIn v={dayOf(s, t).weight} max={400} on={n => editDay(t, d => { d.weight = n })} suffix="kg" placeholder="bugün" aria-label="Bugünkü kilo" /></span>} i={2}>{ws.length > 1 ? <Line data={ws} unit="kg" h={110} /> : <p className="sub">Bugünkü kilonu yaz. İkinci kayıtta çizgi başlar.</p>}</Card>
    </div>
    <Card className="s7" title="Geçmiş" icon={History} right={s.workouts.length > 5 && <button className="lnk" onClick={() => setAll(!all)}>{all ? 'Daralt' : `Hepsi (${s.workouts.length})`}</button>} i={3}>
      {s.workouts.length ? <ul className="rows">{s.workouts.slice(0, all ? 999 : 5).map(w => <li key={w.id}><span className="gr"><b>{w.name}</b></span><em>{w.sets.length} set</em><em>{nf(volume(w))} kg</em><em>{Math.round(w.secs / 60)} dk</em><em>{relDay(w.date)}</em><Btn kind="bare" icon={Trash2} label="Sil" onClick={() => act('Antrenman silindi', s => { s.workouts = s.workouts.filter(x => x.id !== w.id) })} /></li>)}</ul> : <p className="sub">Bitirdiğin antrenmanlar burada birikir.</p>}</Card>
    <Card className="s5" title="Rekorlar" icon={Trophy} i={4}>{pr.size ? <ul className="rows">{[...pr].sort((a, b) => b[1].kg - a[1].kg).slice(0, 6).map(([n, p]) => <li key={n}><span className="gr">{n}</span><b>{nf(p.kg, 1)} kg × {p.reps}</b><em>{fmt(p.date, { day: 'numeric', month: 'short' })}</em></li>)}</ul> : <p className="sub">Kilo girerek yaptığın en iyi setler burada görünür.</p>}</Card>
  </>
}
