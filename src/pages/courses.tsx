import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { GraduationCap, Plus, Trash2, CalendarClock, MapPin, Calculator, Wand2 } from 'lucide-react'
import { useS, mut, act, courseMath, newEvent, eventsOn, type Course } from '../store'
import { Card, Btn, Seg, Check, Ring, Num, NumIn, Input, Adder, Empty, Sheet, Field, Bar , Title } from '../ui'
import { today, addDays, diffDays, uid, nf, hm, toMin, relDay, fmt } from '../lib/date'

type T = 'Hepsi' | Course['status']
const mk = (name: string, status: Course['status']): Course => ({ id: uid(), name, credit: 0, status, pass: 50, examDate: null, note: '', topics: [], parts: [{ id: uid(), name: 'Vize', weight: 40, grade: null }, { id: uid(), name: 'Final', weight: 60, grade: null }] })
const ORDER = { Kaldım: 0, Alıyorum: 1, Geçtim: 2 }

export function Courses() {
  const cs = useS(s => s.courses), [f, setF] = useState<T>('Hepsi')
  const l = cs.filter(c => f === 'Hepsi' || c.status === f).sort((a, b) => ORDER[a.status] - ORDER[b.status] || (a.examDate ?? '9').localeCompare(b.examDate ?? '9'))
  const left = cs.filter(c => c.status === 'Kaldım')
  return (
    <div className="page">
      <div className="ph"><Title>Dersler</Title><Seg id="cf" value={f} onChange={setF} items={['Hepsi', 'Kaldım', 'Alıyorum', 'Geçtim'] as const} /></div>
      <div className="bento">
        <Card className="s12 csum"><div className="sums"><div><b className="xl"><Num v={left.length} /></b><span>kaldığım ders</span></div><div><b className="xl"><Num v={left.reduce((a, c) => a + c.credit, 0)} /></b><span>verilecek kredi</span></div><div><b className="xl"><Num v={cs.filter(c => c.status === 'Geçtim').length} /></b><span>geçilen</span></div></div>
          <Adder placeholder="Ders adı yaz, Enter" onAdd={n => mut(s => { s.courses.unshift(mk(n, f === 'Hepsi' ? 'Kaldım' : f)) })} /></Card>
        <AnimatePresence>{l.map((c, i) => <CourseCard key={c.id} c={c} i={i} />)}</AnimatePresence>
        {!l.length && <Card className="s12" i={1}><Empty icon={GraduationCap} title={cs.length ? 'Bu grupta ders yok' : 'Kaldığın dersleri buraya yaz'} text="Notlarını gir, geçmek için kaç alman gerektiğini gör. Konuları ekle, kaldığın yer işaretlensin, çalışma planı takvime dağılsın." /></Card>}
      </div>
    </div>
  )
}

function CourseCard({ c, i }: { c: Course; i: number }) {
  const ed = (fn: (x: Course) => void) => mut(s => { const x = s.courses.find(y => y.id === c.id); if (x) fn(x) })
  const [plan, setPlan] = useState(false)
  const m = courseMath(c), done = c.topics.filter(t => t.done).length, here = c.topics.find(t => !t.done), n = c.examDate ? diffDays(today(), c.examDate) : null
  const graded = c.parts.some(p => p.grade !== null)
  const msg = m.need === null ? (m.got >= c.pass ? `Ortalaman ${nf(m.got, 1)}. Geçtin.` : `Ortalaman ${nf(m.got, 1)}. Geçme notu ${c.pass}.`)
    : m.need <= 0 ? 'Geçmeyi garantiledin.' : m.need > 100 ? 'Kalan sınavlar geçmeye yetmiyor.' : `Kalan sınavlardan ${Math.ceil(m.need)} alırsan geçersin.`
  return (
    <Card className={`s6 course ${c.status === 'Geçtim' ? 'passed' : ''}`} i={1 + i}>
      <div className="co-h"><div className="gr"><input className="bare lg" value={c.name} aria-label="Ders adı" onChange={e => ed(x => { x.name = e.target.value })} />
        <Seg id={'st' + c.id} value={c.status} onChange={v => { ed(x => { x.status = v; x.passedAt = v === 'Geçtim' ? today() : undefined }) }} items={['Kaldım', 'Alıyorum', 'Geçtim'] as const} /></div>
        <Ring pct={(m.need === null ? m.got : m.need > 100 ? 100 : m.need) / 100} size={96} w={8} label={msg}><b className="mid"><Num v={Math.ceil(m.need ?? m.got)} /></b><small>{m.need === null ? 'ortalama' : 'gereken'}</small></Ring></div>
      <p className="msg"><Calculator size={15} />{msg}{m.sum !== 100 && ` Ağırlıklar toplamı %${m.sum}, 100 olmalı.`}</p>
      <div className="parts">{c.parts.map(p => <div key={p.id}><input className="bare" value={p.name} aria-label="Sınav adı" onChange={e => ed(x => { x.parts.find(y => y.id === p.id)!.name = e.target.value })} />
        <NumIn v={p.weight} max={100} on={v => ed(x => { x.parts.find(y => y.id === p.id)!.weight = v })} suffix="%" aria-label={`${p.name} ağırlığı`} />
        <GradeIn v={p.grade} name={p.name} on={v => ed(x => { x.parts.find(y => y.id === p.id)!.grade = v })} />
        <Btn kind="bare" icon={Trash2} label="Sınavı sil" disabled={c.parts.length < 2} onClick={() => ed(x => { x.parts = x.parts.filter(y => y.id !== p.id) })} /></div>)}
        <button className="lnk" onClick={() => ed(x => { x.parts.push({ id: uid(), name: 'Ödev', weight: 0, grade: null }) })}>Not kalemi ekle</button></div>
      <div className="three"><Field label="Sınav günü"><Input type="date" value={c.examDate ?? ''} onChange={e => ed(x => { x.examDate = e.target.value || null })} /></Field><Field label="Kredi"><NumIn v={c.credit} max={60} on={v => ed(x => { x.credit = v })} /></Field><Field label="Geçme notu"><NumIn v={c.pass} max={100} on={v => ed(x => { x.pass = v })} /></Field></div>
      <div className="topics"><div className="tp-h"><b>Konular</b><span>{c.topics.length ? `${done}/${c.topics.length}` : ''}{n !== null && n >= 0 && `${c.topics.length ? ', ' : ''}sınav ${n === 0 ? 'bugün' : `${n} gün sonra`}`}</span></div>
        {c.topics.length > 0 && <Bar pct={done / c.topics.length} />}
        <ul className="rows">{c.topics.map(t => <li key={t.id} className={`${t.done ? 'off' : ''} ${t.id === here?.id ? 'here' : ''}`}><Check on={t.done} label={t.t} onClick={() => ed(x => { const y = x.topics.find(y => y.id === t.id)!; y.done = !y.done; y.at = y.done ? today() : undefined })} /><span className="gr">{t.t}</span>{t.id === here?.id && <motion.em layoutId={'here' + c.id} className="pin"><MapPin size={12} />kaldığım yer</motion.em>}<Btn kind="bare" icon={Trash2} label="Konuyu sil" className="hov" onClick={() => ed(x => { x.topics = x.topics.filter(y => y.id !== t.id) })} /></li>)}</ul>
        <Adder placeholder="Konu ekle, virgülle çoğalt" onAdd={t => ed(x => { t.split(',').map(y => y.trim()).filter(Boolean).forEach(y => x.topics.push({ id: uid(), t: y, done: false })) })} /></div>
      <div className="acts"><Btn icon={Wand2} disabled={!here} onClick={() => setPlan(true)}>Çalışma planı çıkar</Btn><Btn icon={Trash2} label="Dersi sil" onClick={() => act(`${c.name} silindi`, s => { s.courses = s.courses.filter(x => x.id !== c.id) })} /></div>
      <PlanSheet c={c} open={plan} onClose={() => setPlan(false)} graded={graded} />
    </Card>
  )
}

/** Zero is a real grade here, empty means "not graded yet". */
function GradeIn({ v, on, name }: { v: number | null; on: (n: number | null) => void; name: string }) {
  return <span className="numin"><input className="in" inputMode="decimal" placeholder="not" aria-label={`${name} notu`} defaultValue={v ?? ''} onChange={e => { const t = e.target.value.replace(',', '.').trim(), n = parseFloat(t); on(t === '' || !Number.isFinite(n) ? null : Math.min(100, Math.max(0, n))) }} /></span>
}

function PlanSheet({ c, open, onClose }: { c: Course; open: boolean; onClose: () => void; graded: boolean }) {
  const evs = useS(s => s.events), [at, setAt] = useState('19:00'), [len, setLen] = useState('60')
  const left = c.topics.filter(t => !t.done), t0 = today()
  const span = c.examDate && c.examDate > t0 ? diffDays(t0, c.examDate) : left.length + 1
  /* spread topics evenly up to the day before the exam, then slide past clashes */
  const rows = left.map((t, i) => {
    const date = addDays(t0, Math.min(span - 1, Math.floor((i * Math.max(1, span - 1)) / left.length) + (span > left.length ? 1 : 0)))
    return { t: t.t, date }
  }).map((r, i, all) => {
    let start = toMin(at) + all.slice(0, i).filter(x => x.date === r.date).length * (+len + 10)
    for (const e of eventsOn(evs, r.date)) if (start < e.start + e.len && start + +len > e.start) start = e.start + e.len
    return { ...r, start: Math.min(start, 1440 - +len) }
  })
  return <Sheet open={open} onClose={onClose} title={`${c.name} çalışma planı`}><div className="form">
    <p className="sub">{left.length} konu, {c.examDate ? `sınava ${span} gün` : 'sınav günü yok, her güne bir konu'}.</p>
    <div className="two"><Field label="Saat"><Input type="time" value={at} onChange={e => e.target.value && setAt(e.target.value)} /></Field><Field label="Süre"><Seg id="pl" value={len} onChange={setLen} items={['30', '45', '60', '90'].map(v => ({ v, l: `${v} dk` }))} /></Field></div>
    <ul className="rows pickl">{rows.map((r, i) => <motion.li key={r.t + i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .03 }}><CalendarClock size={15} /><span className="gr">{r.t}</span><em>{relDay(r.date)}{diffDays(t0, r.date) > 1 && diffDays(t0, r.date) < 7 && `, ${fmt(r.date, { day: 'numeric' })}`}</em><em>{hm(r.start)}</em></motion.li>)}</ul>
    <Btn kind="solid" icon={Plus} onClick={() => { act(`${rows.length} çalışma takvime eklendi`, s => { rows.forEach(r => s.events.push(newEvent(`${c.name}: ${r.t}`, r.date, r.start, +len))) }); onClose() }}>Takvime yerleştir</Btn></div></Sheet>
}
