import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, ListTodo, CalendarRange, Trash2, Check as Ck, Clock3, Flag, ChevronDown, GripVertical } from 'lucide-react'
import { useS, mut, act, eventsOn, newEvent, newTask, quickAdd, toggleEvent, toggleTask, type Ev, type Task } from '../store'
import { Card, Btn, Adder, Check, Seg, Sheet, Field, Input, Bar, Columns, Num, spring } from '../ui'
import { today, addDays, week, weekStart, fmt, DAYS, dow, hm, toMin, nowMin, clamp, relDay, uid } from '../lib/date'
import { parse } from '../lib/parse'
import { useTick } from '../App'

const PX = 50
type Drag = { ev: Ev; day: string; mode: 'move' | 'size'; x: number; y: number; dx: number; dy: number }

/** Overlapping plans share the column side by side. */
const lanes = (l: Ev[]) => {
  const out = new Map<string, [number, number]>(); let grp: Ev[] = [], ends: number[] = [], stop = 0
  const flush = () => { grp.forEach(e => { out.get(e.id)![1] = ends.length }); grp = []; ends = [] }
  for (const e of l) {
    if (e.start >= stop) flush()
    let i = ends.findIndex(x => x <= e.start); if (i < 0) i = ends.length
    ends[i] = e.start + e.len; stop = Math.max(stop, ends[i]); out.set(e.id, [i, 1]); grp.push(e)
    if (grp.length === 1) stop = ends[i]
  }
  flush(); return out
}

export function Week() {
  const events = useS(s => s.events), s = useS()
  const [at, setAt] = useState(weekStart(today()))
  const [dir, setDir] = useState(0)
  const [early, setEarly] = useState(false)
  const [sel, setSel] = useState<{ ev: Ev; day: string; fresh?: boolean } | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [ghost, setGhost] = useState<{ t: Task; x: number; y: number } | null>(null)
  const [phoneDay, setPhoneDay] = useState(dow(today()))
  const swipe = useRef<[number, number]>([0, 0]), grid = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null)
  useTick(30000)
  const H0 = early ? 0 : 6, days = week(at), t = today()
  const phone = useNarrow(720)
  const shown = phone ? [days[phoneDay]] : days
  useLayoutEffect(() => { if (box.current) box.current.scrollTop = Math.max(0, (clamp(nowMin() / 60 - 2.5, H0, 17) - H0) * PX) }, [early])

  const spot = (cx: number, cy: number) => {
    const r = grid.current!.getBoundingClientRect(), b = box.current!.getBoundingClientRect()
    if (cx < r.left || cx > r.right || cy < b.top || cy > b.bottom) return null
    return { day: shown[clamp(Math.floor((cx - r.left) / (r.width / shown.length)), 0, shown.length - 1)], min: H0 * 60 + Math.round(((cy - r.top) / PX) * 4) * 15 }
  }
  const colW = () => (grid.current?.offsetWidth ?? 700) / shown.length
  const preview = (d: Drag) => {
    const shift = Math.round((d.dy / PX) * 4) * 15
    if (d.mode === 'size') return { day: d.day, start: d.ev.start, len: clamp(d.ev.len + shift, 15, 1440 - d.ev.start) }
    const i = clamp(shown.indexOf(d.day) + Math.round(d.dx / colW()), 0, shown.length - 1)
    return { day: shown[i], start: clamp(d.ev.start + shift, H0 * 60, 1440 - d.ev.len), len: d.ev.len }
  }
  const drop = () => {
    if (!drag) return
    const p = preview(drag), e = drag.ev
    setDrag(null)
    if (Math.abs(drag.dx) + Math.abs(drag.dy) < 5) return setSel({ ev: e, day: drag.day })
    if (p.day === drag.day && p.start === e.start && p.len === e.len) return
    const rep = e.days.length > 0
    act(`${e.title}: ${DAYS[dow(p.day)]} ${hm(p.start)}${rep ? '. Tekrarların hepsi taşındı' : ''}`, s => {
      const x = s.events.find(x => x.id === e.id)!
      x.start = p.start; x.len = p.len
      if (p.day !== drag.day) { if (rep) { x.days = [...new Set(x.days.map(d => d === dow(drag.day) ? dow(p.day) : d))].sort(); if (p.day < x.date) x.date = p.day } else x.date = p.day }
    })
  }
  const move = (n: number) => { setDir(n); setAt(addDays(at, n * 7)) }
  const from = fmt(days[0], { day: 'numeric', month: 'long' }), to = fmt(days[6], { day: 'numeric', month: 'long' })
  const flow = days.map(d => { const l = eventsOn(events, d); return { l: DAYS[dow(d)], v: l.reduce((a, e) => a + e.len, 0) / 60, full: fmt(d, { day: 'numeric', month: 'long' }), now: d === t } })
  const all = days.flatMap(d => eventsOn(events, d).map(e => !!e.done[d]))

  return (
    <div className="week">
      <Card className="cal">
        <div className="cal-h">
          <h1>{days[0].slice(5, 7) === days[6].slice(5, 7) ? `${+days[0].slice(8)} – ${to}` : phone ? `${fmt(days[0], { day: 'numeric', month: 'short' })} – ${fmt(days[6], { day: 'numeric', month: 'short' })}` : `${from} – ${to}`}</h1>
          <div className="pm"><Btn icon={ChevronLeft} label="Önceki hafta" onClick={() => move(-1)} />{at !== weekStart(t) && <Btn onClick={() => { setDir(at < t ? 1 : -1); setAt(weekStart(t)); setPhoneDay(dow(t)) }}>Bu hafta</Btn>}<Btn icon={ChevronRight} label="Sonraki hafta" onClick={() => move(1)} /></div>
          <Adder placeholder="Söyler gibi yaz: cuma 16:00 dişçi" onAdd={x => { const l = quickAdd(x), p = l[0]; if (p && p.kind === 'event') { setDir(p.date > at ? 1 : -1); setAt(weekStart(p.date)); setPhoneDay(dow(p.date)) } }} />
        </div>
        <div className="cal-d">{days.map((d, i) => <button key={d} className={`${d === t ? 'now' : ''} ${phone && i === phoneDay ? 'sel' : ''}`} onClick={() => setPhoneDay(i)} tabIndex={phone ? 0 : -1}><small>{DAYS[i]}</small><b><Num v={+d.slice(8)} /></b></button>)}</div>
        <div className="cal-b" ref={box} onTouchStart={e => { swipe.current = [e.touches[0].clientX, e.touches[0].clientY] }} onTouchEnd={e => { const [x, y] = swipe.current, dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (!phone || drag || Math.abs(dx) < 60 || Math.abs(dy) > 45) return; const n = phoneDay + (dx < 0 ? 1 : -1); setDir(dx < 0 ? 1 : -1); if (n < 0) { move(-1); setPhoneDay(6) } else if (n > 6) { move(1); setPhoneDay(0) } else setPhoneDay(n) }}>
          <div className="hrs">{Array.from({ length: 24 - H0 }, (_, i) => <span key={i} style={{ height: PX }}>{(i > 0 || phone) && `${String(i + H0).padStart(2, '0')}:00`}</span>)}</div>
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div key={at + (phone ? phoneDay : '')} ref={grid} className="grid" style={{ height: (24 - H0) * PX, backgroundSize: `100% ${PX}px` }} initial={{ opacity: 0, x: dir * 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -40 }} transition={{ duration: .18 }}>
              {shown.map(d => {
                const l = eventsOn(events, d).filter(e => e.start + e.len > H0 * 60), ln = lanes(l)
                return <div key={d} className={`gcol ${d === t ? 'now' : ''}`} onClick={e => { if (e.target !== e.currentTarget) return; const p = spot(e.clientX, e.clientY); if (p) setSel({ ev: newEvent('', p.day, Math.min(Math.floor(p.min / 30) * 30, 1410), 60), day: p.day, fresh: true }) }}>
                  {l.map(e => {
                    const dr = drag?.ev.id === e.id && drag.day === d ? drag : null, p = dr ? preview(dr) : null, [c, n] = ln.get(e.id)!
                    const len = p?.len ?? e.len, dx = p ? (shown.indexOf(p.day) - shown.indexOf(d)) * colW() : 0, top = Math.max(0, ((p?.start ?? e.start) / 60 - H0) * PX)
                    return <motion.div key={e.id} layout={false} className={`ev ${e.done[d] ? 'off' : ''} ${dr ? 'drag' : ''} ${len < 40 ? 'tiny' : ''}`} role="button" tabIndex={0} aria-label={`${e.title}, ${hm(e.start)}`}
                      initial={{ opacity: 0, scale: .85 }} animate={{ opacity: 1, scale: dr ? 1.03 : 1, x: dx, top, height: Math.max(20, (len / 60) * PX - 3) }} transition={dr ? { type: 'spring', stiffness: 700, damping: 40 } : spring}
                      style={{ left: `${(c / n) * 100}%`, width: `calc(${100 / n}% - 4px)` }}
                      onPointerDown={x => { if (x.button) return; x.currentTarget.setPointerCapture(x.pointerId); setDrag({ ev: e, day: d, mode: (x.target as HTMLElement).classList.contains('rs') ? 'size' : 'move', x: x.clientX, y: x.clientY, dx: 0, dy: 0 }) }}
                      onPointerMove={x => drag && setDrag({ ...drag, dx: x.clientX - drag.x, dy: x.clientY - drag.y })} onPointerUp={drop} onPointerCancel={() => setDrag(null)}
                      onKeyDown={x => x.key === 'Enter' && setSel({ ev: e, day: d })}>
                      <b>{e.title}</b><small>{hm(p?.start ?? e.start)}{p && ` – ${hm((p.start + p.len) % 1440)}`}</small><i className="rs" /></motion.div>
                  })}
                  {d === t && nowMin() >= H0 * 60 && <div className="nowl" style={{ top: (nowMin() / 60 - H0) * PX }} />}
                </div>
              })}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="cal-f"><span>Boşluğa dokun ekle, sürükle taşı, alt kenardan uzat.</span><button className="lnk" onClick={() => setEarly(!early)}>{early ? 'Gece saatlerini gizle' : 'Gece saatlerini göster'}</button></div>
      </Card>

      <div className="week-s">
        <Tasks onGrab={(t, e) => {
          const mv = (x: PointerEvent) => setGhost({ t, x: x.clientX, y: x.clientY })
          const up = (x: PointerEvent) => {
            removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); setGhost(null)
            const p = grid.current && spot(x.clientX, x.clientY)
            if (p) act(`${t.title}: ${DAYS[dow(p.day)]} ${hm(p.min)}`, s => { s.events.push(newEvent(t.title, p.day, clamp(p.min, 0, 1380))); s.tasks = s.tasks.filter(y => y.id !== t.id) })
          }
          const cancel = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); setGhost(null) }
          e.preventDefault(); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', cancel, { once: true })
        }} />
        <Card title="Haftanın yükü" icon={CalendarRange} right={all.length ? `${all.filter(Boolean).length}/${all.length} bitti` : 'plan yok'} i={3}><Columns data={flow} unit="saat" h={96} /></Card>
      </div>
      <AnimatePresence>{ghost && <motion.div className="dragging" style={{ left: ghost.x, top: ghost.y }} initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1, rotate: -2 }} exit={{ scale: .8, opacity: 0 }}>{ghost.t.title}</motion.div>}</AnimatePresence>
      <EvSheet sel={sel} onClose={() => setSel(null)} />
    </div>
  )
}

export const useNarrow = (w: number) => { const q = `(max-width:${w}px)`; const [m, s] = useState(() => matchMedia(q).matches); useEffect(() => { const x = matchMedia(q), f = () => s(x.matches); x.addEventListener('change', f); return () => x.removeEventListener('change', f) }, [q]); return m }

function EvSheet({ sel, onClose }: { sel: { ev: Ev; day: string; fresh?: boolean } | null; onClose: () => void }) {
  const [e, set] = useState<Ev | null>(null)
  useEffect(() => { if (sel) set(structuredClone(sel.ev)) }, [sel])
  const live = useS(s => s.events.find(x => x.id === e?.id))
  if (!e) return null
  const day = sel?.day ?? e.date, done = !!live?.done[day]
  const save = () => {
    const x = { ...e, title: e.title.trim() || 'Adsız plan' }
    if (x.days.length) while (!x.days.includes(dow(x.date))) x.date = addDays(x.date, 1)
    act(sel?.fresh ? 'Plan eklendi' : 'Plan güncellendi', s => { const i = s.events.findIndex(y => y.id === x.id); if (i < 0) s.events.push(x); else s.events[i] = { ...x, done: s.events[i].done, skip: s.events[i].skip } }); onClose()
  }
  return (
    <Sheet open={!!sel} onClose={onClose} title={sel?.fresh ? 'Yeni plan' : 'Planı düzenle'}>
      <form className="form" onSubmit={x => { x.preventDefault(); save() }}>
        <Input data-first value={e.title} onChange={x => set({ ...e, title: x.target.value })} placeholder="Ne yapacaksın?" aria-label="Başlık" className="lg" />
        <div className="two"><Field label="Gün"><Input type="date" value={e.date} onChange={x => x.target.value && set({ ...e, date: x.target.value })} /></Field>
          <Field label="Saat"><Input type="time" step={300} value={hm(e.start)} onChange={x => x.target.value && set({ ...e, start: toMin(x.target.value) })} /></Field></div>
        <Field label="Süre"><Seg id="evlen" value={String(e.len)} onChange={v => set({ ...e, len: +v })} items={[...new Set([30, 60, 90, 120, 180, e.len])].sort((a, b) => a - b).map(n => ({ v: String(n), l: n < 60 ? `${n} dk` : `${String(n / 60).slice(0, 4).replace('.', ',')} sa` }))} wrap /></Field>
        <Field label="Her hafta tekrar"><div className="dayp">{DAYS.map((d, i) => <button type="button" key={d} className={e.days.includes(i) ? 'on' : ''} aria-pressed={e.days.includes(i)} onClick={() => set({ ...e, days: e.days.includes(i) ? e.days.filter(x => x !== i) : [...e.days, i].sort() })}>{d}</button>)}</div></Field>
        <div className="acts"><Btn kind="solid" type="submit">Kaydet</Btn>
          {!sel?.fresh && <Btn icon={Ck} onClick={() => { toggleEvent(e.id, day); onClose() }}>{done ? 'Bitmedi' : 'Bitti'}</Btn>}
          {!sel?.fresh && e.days.length > 0 && <Btn onClick={() => { act('Yalnızca bu gün atlandı', s => { s.events.find(x => x.id === e.id)!.skip[day] = true }); onClose() }}>Bu günü atla</Btn>}
          {!sel?.fresh && <Btn icon={Trash2} label="Planı sil" onClick={() => { act('Plan silindi', s => { s.events = s.events.filter(x => x.id !== e.id) }); onClose() }} />}</div>
      </form>
    </Sheet>
  )
}

type F = 'Açık' | 'Bugün' | 'Bitti'
function Tasks({ onGrab }: { onGrab: (t: Task, e: React.PointerEvent) => void }) {
  const tasks = useS(s => s.tasks), t = today()
  const [f, setF] = useState<F>('Açık'), [list, setList] = useState('Hepsi'), [open, setOpen] = useState<string | null>(null), [nl, setNl] = useState('')
  const lists = useMemo(() => [...new Set(['Genel', 'Alışveriş', ...tasks.map(x => x.list), ...(list === 'Hepsi' ? [] : [list])])], [tasks, list])
  const l = tasks.filter(x => (list === 'Hepsi' || x.list === list) && (f === 'Bitti' ? x.done : !x.done && (f === 'Açık' || (x.date && x.date <= t))))
    .sort((a, b) => f === 'Bitti' ? (b.doneAt ?? '').localeCompare(a.doneAt ?? '') : (a.date ?? '9').localeCompare(b.date ?? '9') || b.prio - a.prio)
  const add = (x: string) => { const p = parse(x); const task = p?.kind === 'task' ? newTask(p.title, p.date ?? (f === 'Bugün' ? t : null), p.prio, list === 'Hepsi' ? 'Genel' : list) : null; if (task) mut(s => { s.tasks.unshift(task) }); else quickAdd(x) }
  const ed = (id: string, fn: (x: Task) => void) => mut(s => fn(s.tasks.find(x => x.id === id)!))
  return (
    <Card title="Yapılacaklar" icon={ListTodo} className="tasks" right={<Seg id="tf" value={f} onChange={setF} items={['Açık', 'Bugün', 'Bitti'] as const} />} i={2}>
      <div className="chips lists">{['Hepsi', ...lists].map(x => <button key={x} className={`chip ${x === list ? 'on' : ''}`} onClick={() => setList(x)}>{x}</button>)}</div>
      <ul className="rows scroll">
        <AnimatePresence initial={false} mode="popLayout">
          {l.map(x => <motion.li layout="position" key={x.id} className={`task ${x.done ? 'off' : ''}`} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }}>
            <div className="task-r">
              {!x.done && <span className="grab" onPointerDown={e => onGrab(x, e)} title="Takvime sürükle"><GripVertical size={14} /></span>}
              <Check on={x.done} label={x.title} onClick={() => toggleTask(x.id)} />
              <button className="gr tx" onClick={() => setOpen(open === x.id ? null : x.id)} aria-expanded={open === x.id}>{x.title}</button>
              {x.sub.length > 0 && <em>{x.sub.filter(y => y.done).length}/{x.sub.length}</em>}{x.date && <em className={x.date < t && !x.done ? 'late' : ''}>{relDay(x.date)}</em>}{x.prio > 0 && <i className="prio" data-p={x.prio} />}
              <motion.span animate={{ rotate: open === x.id ? 180 : 0 }} className="chev"><ChevronDown size={14} /></motion.span>
            </div>
            <AnimatePresence initial={false}>{open === x.id && <motion.div className="task-d" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .22 }}><div>
              <Input value={x.title} aria-label="Görev adı" onChange={e => ed(x.id, y => { y.title = e.target.value })} />
              <div className="two"><Input type="date" aria-label="Tarih" value={x.date ?? ''} onChange={e => ed(x.id, y => { y.date = e.target.value || null })} />
                <select className="in" aria-label="Liste" value={x.list} onChange={e => ed(x.id, y => { y.list = e.target.value })}>{lists.map(y => <option key={y}>{y}</option>)}</select></div>
              <Seg id={'pr' + x.id} value={String(x.prio)} onChange={v => ed(x.id, y => { y.prio = +v })} items={[{ v: '0', l: 'Normal' }, { v: '1', l: 'Önemli' }, { v: '2', l: 'Acil' }]} />
              <ul className="rows">{x.sub.map(y => <li key={y.id} className={y.done ? 'off' : ''}><Check size={18} on={y.done} label={y.t} onClick={() => ed(x.id, z => { const q = z.sub.find(q => q.id === y.id)!; q.done = !q.done })} /><span className="gr">{y.t}</span></li>)}</ul>
              {x.sub.length > 0 && <Bar pct={x.sub.filter(y => y.done).length / x.sub.length} h={4} />}
              <Adder placeholder="Alt adım ekle" onAdd={v => ed(x.id, y => { y.sub.push({ id: uid(), t: v, done: false }) })} />
              <div className="acts"><Btn icon={Clock3} onClick={() => act('Yarına alındı', s => { s.tasks.find(y => y.id === x.id)!.date = addDays(t, 1) })}>Yarına</Btn><Btn icon={Trash2} onClick={() => act('Görev silindi', s => { s.tasks = s.tasks.filter(y => y.id !== x.id) })}>Sil</Btn></div>
            </div></motion.div>}</AnimatePresence>
          </motion.li>)}
        </AnimatePresence>
        {!l.length && <li className="hint">{f === 'Bitti' ? 'Henüz biten yok.' : 'Liste temiz.'}</li>}
      </ul>
      <Adder placeholder="Görev ekle, ! ile öne al" onAdd={add} icon={Flag} />
      <form className="newlist" onSubmit={e => { e.preventDefault(); if (nl.trim()) { const n = nl.trim(); setList(n); setNl('') } }}><input className="bare" value={nl} onChange={e => setNl(e.target.value)} placeholder="Yeni liste adı yaz, Enter" aria-label="Yeni liste" /></form>
    </Card>
  )
}
