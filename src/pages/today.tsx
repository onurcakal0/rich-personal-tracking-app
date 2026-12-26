import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Sparkles, ListChecks, Droplet, Moon, Timer, Repeat, Apple, Dumbbell, HeartPulse, Flame, PenLine, BookMarked, GraduationCap, Target, Star, Trophy, Pill, Play, Pause, RotateCcw, Trash2, Plus, Mic, ArrowRight, Medal } from 'lucide-react'
import { useS, mut, act, editDay, dayOf, dayScore, eventsOn, toggleEvent, toggleTask, toggleHabit, habitRun, quickAdd, newTask, targets, intake, timerLeft, timerSet, timerToggle, nextExam, goalPct, areaPct, courseMath, challengeState } from '../store'
import { Card, Num, Ring, Bar, Check, PlusMinus, Btn, Adder, SlideDone, Dial, Glass, Jug, Sheet, Seg, Input, Grow, spring } from '../ui'
import { today, fmt, hm, lastDays, dow, DAYS, relDay, diffDays, uid, nf, nowMin, parseISO, week } from '../lib/date'
import { describe } from '../palette'
import { go, useTick } from '../App'
import { Scene } from '../scene'
import { useNarrow } from './week'
import { startSession } from './session'

export function Hero() {
  const phone = useNarrow(720)
  const s = useS(), d = today(), h = new Date().getHours()
  const sc = dayScore(s)
  const y = parseISO(d), start = new Date(y.getFullYear(), 0, 1), days = new Date(y.getFullYear(), 1, 29).getMonth() === 1 ? 366 : 365
  const n = Math.round((y.getTime() - start.getTime()) / 864e5) + 1
  const hi = h < 5 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar'
  const next = eventsOn(s.events, d).find(e => e.start > nowMin() && !e.done[d])
  const to27 = diffDays(d, '2027-01-01')
  return (
    <Card className={`hero ${s.ui.scene ? 'scenic' : ''}`}>{s.ui.scene && <Scene />}
      <div className="hero-t">
        <div><h1><Num v={y.getDate()} /> <span>{fmt(d, { month: 'long' })}</span></h1>
          <p>{hi}{s.profile.name && `, ${s.profile.name}`}. {next ? <>Sırada <b>{next.title}</b>, {hm(next.start)}.</> : sc.all === 0 ? 'Gün boş. İlk satırı yaz.' : sc.done === sc.all ? 'Bugünlük her şey bitti.' : `${sc.all - sc.done} şey kaldı.`}</p></div>
        <Ring pct={sc.pct} size={phone ? 74 : 104} w={phone ? 7 : 9} label={`Bugünün yüzde ${Math.round(sc.pct * 100)} kadarı tamam`}><b><Num v={Math.round(sc.pct * 100)} /><small>%</small></b></Ring>
      </div>
      <div className="hero-b"><Bar pct={n / days} h={7} /><div><span>{y.getFullYear()} yılının {n}. günü</span><span>{to27 > 0 ? `2027'ye ${to27} gün` : `${days - n} gün kaldı`}</span></div></div>
    </Card>
  )
}

type SR = { start: () => void; stop: () => void; lang: string; continuous: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void }
export function Dump() {
  const [t, set] = useState('')
  const [rec, setRec] = useState<SR | null>(null)
  const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
  const SRc = W.SpeechRecognition ?? W.webkitSpeechRecognition
  const lines = t.split('\n').map(describe).filter(x => !!x)
  const sort = () => { if (quickAdd(t).length) set('') }
  const listen = () => {
    if (rec) return rec.stop()
    const r = new SRc!(); r.lang = 'tr-TR'; r.continuous = true
    const base = t ? t + '\n' : ''
    r.onresult = e => set(base + Array.from(e.results).map(x => x[0].transcript.trim()).join('\n'))
    r.onend = r.onerror = () => setRec(null)
    r.start(); setRec(r)
  }
  return (
    <Card className="dump" title="Kafanı boşalt" icon={Sparkles} right="her satıra bir şey">
      <textarea className="in" value={t} onChange={e => set(e.target.value)} placeholder={'yarın 16:00 dişçi\nher pzt çar cum 19:00 spor\n250 tl market'} aria-label="Aklındakiler" onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) sort() }} />
      <div className="dump-f">
        <div className="chips"><AnimatePresence mode="popLayout">
          {lines.length ? lines.slice(0, 4).map((x, i) => <motion.span layout className="chip" key={i} initial={{ opacity: 0, scale: .7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .7, y: 18 }} transition={spring}><x.i size={13} />{x.s}</motion.span>)
            : ['yarın 10:00 annemi ara', 'her gün 18:00 yürüyüş'].map(x => <motion.button layout className="chip dash" key={x} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => set(x)}>{x}</motion.button>)}
        </AnimatePresence></div>
        {SRc && <Btn icon={Mic} label={rec ? 'Dinlemeyi durdur' : 'Sesle yaz'} onClick={listen} className={rec ? 'rec' : ''} />}
        <Btn kind="solid" onClick={sort} disabled={!lines.length}>Yerleştir<ArrowRight size={15} /></Btn>
      </div>
    </Card>
  )
}

export function Top3() {
  const d = today(), top = dayOf(useS(), d).top
  const ph = ['Asıl iş', 'Sonra bu', 'Bir de bu']
  return <Card title="İlk 3" icon={Star} right={`${top.filter(x => x.t && x.d).length}/3`}>
    <ul className="rows">{top.map((x, i) => <li key={i} className={x.d && x.t ? 'off' : ''}><Check on={x.d && !!x.t} label={x.t || ph[i]} onClick={() => x.t && editDay(d, y => { y.top[i].d = !y.top[i].d })} /><input className="bare" value={x.t} placeholder={ph[i]} aria-label={ph[i]} onChange={e => editDay(d, y => { y.top[i].t = e.target.value })} /></li>)}</ul>
  </Card>
}

export function Plan() {
  const s = useS(), d = today()
  useTick(30000)
  const ev = eventsOn(s.events, d), now = nowMin()
  const ts = s.tasks.filter(t => (!t.done && t.date && t.date <= d) || (!t.done && !t.date) || (t.done && t.doneAt === d)).sort((a, b) => +a.done - +b.done || (a.date ? 0 : 1) - (b.date ? 0 : 1) || b.prio - a.prio)
  const done = ev.filter(e => e.done[d]).length + ts.filter(t => t.done).length
  return (
    <Card className="plan" title="Bugün" icon={ListChecks} right={ev.length + ts.length ? `${done}/${ev.length + ts.length}` : undefined}>
      <ul className="rows scroll">
        <AnimatePresence initial={false} mode="popLayout">
          {ev.map(e => <motion.li layout="position" key={e.id} className={e.done[d] ? 'off' : now >= e.start && now < e.start + e.len ? 'live' : ''} exit={{ opacity: 0, x: 20 }}>
            <Check on={!!e.done[d]} label={e.title} onClick={() => toggleEvent(e.id, d)} /><span className="gr">{e.title}</span><em>{hm(e.start)}</em></motion.li>)}
          {ts.map(t => <motion.li layout="position" key={t.id} className={t.done ? 'off' : ''} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }}>
            <Check on={t.done} label={t.title} onClick={() => toggleTask(t.id)} /><span className="gr">{t.title}</span>
            {t.date && t.date < d && !t.done && <em>{relDay(t.date)}</em>}{t.prio > 0 && !t.done && <i className="prio" data-p={t.prio} title={`Öncelik ${t.prio}`} />}
            <Btn kind="bare" icon={Trash2} label="Sil" className="hov" onClick={() => act('Görev silindi', s => { s.tasks = s.tasks.filter(x => x.id !== t.id) })} /></motion.li>)}
        </AnimatePresence>
        {!ev.length && !ts.length && <li className="hint">Bugün için bir şey yok. Aşağıya yaz ya da takvimden ekle.</li>}
      </ul>
      <Adder placeholder="Bugüne ekle: 14:00 toplantı" onAdd={t => { const x = describe(t); if (x?.p.kind === 'task') { const p = x.p; act('Görev eklendi', s => { s.tasks.unshift(newTask(p.title, p.date ?? d, p.prio)) }) } else quickAdd(t) }} />
    </Card>
  )
}

export function Water() {
  const s = useS(), d = today(), w = dayOf(s, d).water, g = s.profile.water, [pour, setPour] = useState(0)
  return <Card className="water" title="Su" icon={Droplet}>
    <div className="water-b"><div className="jugw"><Glass pct={w / g} /><Jug n={pour} /></div><div><div className="big"><Num v={w} /><small>/{g}</small></div>
      <div className="dots">{Array.from({ length: Math.min(g, 12) }, (_, i) => <i key={i} className={i < w ? 'on' : ''} />)}</div>
      <PlusMinus what="Su" onMinus={() => editDay(d, x => { x.water = Math.max(0, x.water - 1) })} onPlus={() => { setPour(n => n + 1); setTimeout(() => editDay(d, x => { x.water++ }), 380) }} /></div></div>
  </Card>
}

export function Sleep() {
  const s = useS(), d = today(), v = dayOf(s, d).sleep
  const l = lastDays(7).map(x => dayOf(s, x).sleep).filter(Boolean)
  return <Card className="sleep" title="Uyku" icon={Moon} right={l.length > 1 ? `7 gün ort. ${nf(l.reduce((a, b) => a + b, 0) / l.length, 1)} sa` : `hedef ${s.profile.sleep} sa`}>
    <Dial v={v} goal={s.profile.sleep} on={n => editDay(d, x => { x.sleep = n })} /></Card>
}

export function Focus() {
  const t = useS(s => s.timer), s = useS(), d = today(), f = dayOf(s, d).focus
  useTick(t.run ? 500 : 60000)
  const left = timerLeft(t)
  return <Card className="focus" title="Odak" icon={Timer} right={`${f}/${s.profile.focus} dk`}>
    <div className="focus-b"><Ring pct={t.len ? 1 - left / t.len : 0} size={112} w={9} label="Odak sayacı"><b className="mid"><Num v={`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`} /></b></Ring>
      <div className="focus-r"><Btn kind="solid" icon={t.run ? Pause : Play} onClick={timerToggle}>{t.run ? 'Duraklat' : 'Başla'}</Btn>
        <div className="mini">{[15, 25, 50].map(m => <button key={m} className={t.len === m * 60 ? 'on' : ''} disabled={t.run} onClick={() => timerSet(m * 60)}>{m}</button>)}<button aria-label="Sıfırla" onClick={() => timerSet(t.len)}><RotateCcw size={13} /></button></div></div></div>
  </Card>
}

export function Habits() {
  const hs = useS(s => s.habits), d = today(), wk = week(d)
  return <Card className="habits" title="Alışkanlıklar" icon={Repeat} right={hs.length ? `${hs.filter(h => h.log[d]).length}/${hs.length} bugün` : undefined}>
    {!hs.length && <p className="sub">Her gün yapmak istediğin küçük bir şey yaz. Haftan burada nokta nokta dolar.</p>}<ul className="rows scroll">{hs.map(h => { const run = habitRun(h.log); return <li key={h.id} className={h.log[d] ? 'did' : ''}>
      <Check on={!!h.log[d]} label={h.title} onClick={() => toggleHabit(h.id, d)} /><span className="gr">{h.title}</span>
      <span className="wk">{wk.map((x, i) => <button key={x} disabled={x > d} className={`${h.log[x] ? 'on' : ''} ${x === d ? 'now' : ''}`} onClick={() => toggleHabit(h.id, x)} aria-label={`${h.title}, ${DAYS[i]}`} aria-pressed={!!h.log[x]} />)}</span>
      <em className="run">{run ? <>{run}<Flame size={12} /></> : ''}</em>
      <Btn kind="bare" icon={Trash2} label="Sil" className="hov" onClick={() => act('Alışkanlık silindi', s => { s.habits = s.habits.filter(x => x.id !== h.id) })} /></li> })}</ul>
    <Adder placeholder="Yeni alışkanlık" onAdd={title => mut(s => { s.habits.push({ id: uid(), title, log: {} }) })} />
  </Card>
}

export function FoodCard() {
  const s = useS(), t = targets(s.profile), x = intake(s.meals, today()), left = t.k - x.k
  return <Card className="foodc" title="Beslenme" icon={Apple} right={<button className="lnk" onClick={() => go('food')}>Yemek ekle</button>}>
    <div className="food-b"><Ring pct={x.k / t.k} size={112} w={9}><b className="mid"><Num v={Math.abs(Math.round(left))} /></b><small>{left >= 0 ? 'kcal kaldı' : 'kcal fazla'}</small></Ring>
      <div className="mac">{([['Protein', x.p, t.p], ['Karbonhidrat', x.c, t.c], ['Yağ', x.f, t.f]] as const).map(([l, a, b]) => <div key={l}><span>{l}<em>{Math.round(a)}/{b} g</em></span><Bar pct={a / b} /></div>)}</div></div>
  </Card>
}

export function SportCard() {
  const s = useS(), d = today(), day = s.program.days.find(x => x.dow === dow(d))
  const w = s.workouts.find(x => x.date === d)
  const next = !day && [1, 2, 3, 4, 5, 6].map(n => s.program.days.find(x => x.dow === (dow(d) + n) % 7)).find(Boolean)
  return <Card className="sportc" title="Spor" icon={Dumbbell} right={<button className="lnk" onClick={() => go('sport')}>Program</button>}>
    {w && !day ? <><div className="ttl">{w.name}</div><p className="sub">{w.sets.length} set, {Math.round(w.secs / 60)} dakika.</p></>
      : day ? <><div className="ttl">{day.name}</div><p className="sub">{day.ex.slice(0, 3).map(e => e.name).join(', ')}{day.ex.length > 3 && ` ve ${day.ex.length - 3} hareket daha`}</p>
        <div className="push"><SlideDone done={!!w} text="Kaydır, antrenmana başla" doneText={w ? `Bitti, ${w.sets.length} set` : ''} onDone={() => startSession(day)} /></div></>
        : s.program.days.length ? <><div className="ttl">Dinlenme günü</div><p className="sub">{next ? `Sıradaki: ${next.name}, ${DAYS[next.dow!]}.` : 'Programında güne bağlı antrenman yok.'}</p></>
          : <><div className="ttl">Programın yok</div><p className="sub">Hedefini ve günlerini seç, haftan kendiliğinden dolsun. İstersen elle kur.</p><div className="push"><Btn kind="solid" onClick={() => go('sport')}>Program hazırla<ArrowRight size={15} /></Btn></div></>}
  </Card>
}

const MOOD = ['Kötü', 'Düşük', 'İdare', 'İyi', 'Harika'], EN = ['Boş', 'Az', 'Orta', 'Yüksek', 'Dolu']
export function CheckIn() {
  const x = dayOf(useS(), today())
  const Row = ({ l, w, v, k }: { l: string; w: string[]; v: number; k: 'mood' | 'energy' }) => <div className="ci"><span>{l}</span><div>{w.map((t, i) => <motion.button whileTap={{ scale: .9 }} key={t} className={v === i + 1 ? 'on' : ''} aria-pressed={v === i + 1} onClick={() => editDay(today(), y => { y[k] = y[k] === i + 1 ? 0 : i + 1 })}><i>{[1, 2, 3, 4, 5].map(b => <b key={b} style={{ height: 4 + b * 2.4 }} className={b <= i + 1 ? 'on' : ''} />)}</i>{t}</motion.button>)}</div></div>
  return <Card title="Nasılsın" icon={HeartPulse}>{Row({ l: 'Ruh hali', w: MOOD, v: x.mood, k: 'mood' })}{Row({ l: 'Enerji', w: EN, v: x.energy, k: 'energy' })}</Card>
}

const PRESETS: [string, string, number, number][] = [
  ['Şekersiz 14 gün', 'Beslenme', 14, 2], ['7 gün sabah rutini', 'Zihin', 7, 1], ['30 gün günlük', 'Zihin', 30, 1], ['30 gün 10.000 adım', 'Spor', 30, 2], ['21 gün yürüyüş', 'Spor', 21, 1], ['14 gün karın', 'Spor', 14, 3],
  ['7 gün soğuk duş', 'Zihin', 7, 3], ['14 gün erken kalk', 'Uyku', 14, 2], ['7 gün ekransız yatak', 'Uyku', 7, 1], ['30 gün günde 20 sayfa', 'Okul', 30, 2], ['21 gün 2 saat ders', 'Okul', 21, 3], ['7 gün harcamasız', 'Para', 7, 2], ['30 gün dışarıdan yemek yok', 'Para', 30, 3],
]
const LV = ['', 'Kolay', 'Dengeli', 'Zorlu']
export function Challenges() {
  const cs = useS(s => s.challenges), d = today()
  const [open, setOpen] = useState(false)
  const [own, setOwn] = useState(''), [len, setLen] = useState<'7' | '14' | '21' | '30'>('14')
  const live = cs.filter(c => !c.doneAt), medals = cs.filter(c => c.doneAt)
  const add = (title: string, area: string, days: number, level: number) => { act('Meydan okuma başladı', s => { s.challenges.unshift({ id: uid(), title, area, days, level, start: d, log: {}, joker: Math.ceil(days / 7) }) }); setOpen(false) }
  const tick = (id: string) => mut(s => { const c = s.challenges.find(c => c.id === id)!; if (c.log[d]) delete c.log[d]; else c.log[d] = true; if (challengeState(c).done) c.doneAt = d })
  return <Card className="chal" title="Meydan okuma" icon={Trophy} right={<button className="lnk" onClick={() => setOpen(true)}>Başlat</button>}>
    {live.length ? <ul className="chl scroll">{live.map(c => { const x = challengeState(c); return <li key={c.id}>
      <span className="day"><b><Num v={x.n} /></b><small>/{c.days} gün</small></span>
      <div className="gr"><b>{c.title}</b><div className="cells">{Array.from({ length: c.days }, (_, i) => <motion.i key={i} className={i < x.n ? 'on' : ''} initial={false} animate={{ scale: i === x.n - 1 ? [1.6, 1] : 1 }} />)}</div><small>{x.missed > c.joker ? `${x.missed} gün kaçtı, kaldığın yerden sürüyor` : `${x.joker} jokerin var`}</small></div>
      <Check size={30} on={!!c.log[d]} label={`${c.title}, bugün`} onClick={() => tick(c.id)} />
      <Btn kind="bare" icon={Trash2} label="Bırak" className="hov" onClick={() => act('Meydan okuma bırakıldı', s => { s.challenges = s.challenges.filter(y => y.id !== c.id) })} /></li> })}</ul>
      : <p className="sub">7 ile 30 gün arası. Kaçan gün joker harcar, seriyi sıfırlamaz. Bitince madalya kalır.</p>}
    {medals.length > 0 && <div className="medals">{medals.slice(0, 8).map(c => <span key={c.id} title={`${c.title}, ${fmt(c.doneAt!, { day: 'numeric', month: 'long' })}`}><Medal size={16} />{c.title}</span>)}</div>}
    {!live.length && <div className="push"><Btn kind="solid" onClick={() => setOpen(true)}>Birini seç<ArrowRight size={15} /></Btn></div>}
    <Sheet open={open} onClose={() => setOpen(false)} title="Meydan okumalar">
      <form className="own" onSubmit={e => { e.preventDefault(); if (own.trim()) { add(own.trim(), 'Kendi', +len, 2); setOwn('') } }}><Input value={own} onChange={e => setOwn(e.target.value)} placeholder="Kendin yaz" aria-label="Kendi meydan okuman" /><Seg id="len" value={len} onChange={setLen} items={['7', '14', '21', '30'] as const} /><Btn kind="solid" type="submit" disabled={!own.trim()}>Başlat</Btn></form>
      {[...new Set(PRESETS.map(p => p[1]))].map(a => <section key={a} className="pre"><h3>{a}</h3>{PRESETS.filter(p => p[1] === a).map(([t, ar, n, lv], i) => <motion.button key={t} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .05 + i * .04, ...spring }} whileHover={{ x: 5 }} disabled={live.some(c => c.title === t)} onClick={() => add(t, ar, n, lv)}><span className="day"><b>{n}</b><small>gün</small></span><span className="gr"><b>{t}</b><small className="lv" data-l={lv}><i /><i /><i />{LV[lv]}</small></span><Plus size={17} /></motion.button>)}</section>)}
    </Sheet>
  </Card>
}

export function Supps() {
  const l = useS(s => s.supps), d = today()
  const [n, setN] = useState(''), [dose, setDose] = useState(''), [open, setOpen] = useState(false)
  return <Card className="supps" title="Takviyeler" icon={Pill} right={<button className="lnk" onClick={() => setOpen(true)}>Ekle</button>}>
    {l.length ? <div className="pills">{l.map(x => <motion.button key={x.id} whileTap={{ scale: .93 }} className={x.log[d] ? 'on' : ''} aria-pressed={!!x.log[d]} onClick={() => mut(s => { const y = s.supps.find(y => y.id === x.id)!; if (y.log[d]) delete y.log[d]; else y.log[d] = true })}><span className="cap" /><b>{x.name}</b><small>{x.log[d] ? 'alındı' : x.dose || 'bugün'}</small></motion.button>)}</div> : <p className="sub">Vitamin, kreatin ya da ilacını ekle, her gün tek dokunuşla işaretle.</p>}
    <Sheet open={open} onClose={() => setOpen(false)} title="Takviyeler">
      <form className="own" onSubmit={e => { e.preventDefault(); if (n.trim()) { mut(s => { s.supps.push({ id: uid(), name: n.trim(), dose: dose.trim(), log: {} }) }); setN(''); setDose('') } }}><Input data-first value={n} onChange={e => setN(e.target.value)} placeholder="Adı" aria-label="Takviye adı" /><Input value={dose} onChange={e => setDose(e.target.value)} placeholder="Doz (isteğe bağlı)" aria-label="Doz" /><Btn kind="solid" type="submit" disabled={!n.trim()}>Ekle</Btn></form>
      <ul className="rows">{l.map(x => <li key={x.id}><span className="gr">{x.name}</span><em>{x.dose}</em><Btn kind="bare" icon={Trash2} label="Sil" onClick={() => act('Takviye silindi', s => { s.supps = s.supps.filter(y => y.id !== x.id) })} /></li>)}</ul>
    </Sheet>
  </Card>
}

export function Streaks() {
  const l = useS(s => s.streaks), d = today()
  return <Card className="streaks" title="Uzak dur" icon={Flame} right="kaç gündür">
    {l.length ? <ul className="stk scroll">{l.map(x => { const n = diffDays(x.start, d), next = [1, 3, 7, 14, 30, 60, 90, 180, 365].find(m => m > n) ?? n + 100; return <li key={x.id}><b className="big"><Num v={n} /></b><div className="gr"><span>{x.title}</span><Bar pct={n / next} /><small>{next} güne {next - n} kaldı{x.best > n && `, rekor ${x.best}`}</small></div>
      <Btn onClick={() => act('Yeniden başladı. Rekorun duruyor.', s => { const y = s.streaks.find(y => y.id === x.id)!; y.best = Math.max(y.best, n); y.start = d })}>Bozdum</Btn><Btn kind="bare" icon={Trash2} label="Sil" className="hov" onClick={() => act('Seri silindi', s => { s.streaks = s.streaks.filter(y => y.id !== x.id) })} /></li> })}</ul> : <p className="sub">Bırakmak istediğin şeyi yaz. Gün sayacı bugünden başlar.</p>}
    <Adder placeholder="Örneğin: sigara, şeker, gece telefonu" onAdd={title => mut(s => { s.streaks.push({ id: uid(), title, start: d, best: 0 }) })} />
  </Card>
}

export function OneLine() {
  const s = useS(), d = today()
  const past = Object.entries(s.days).filter(([k, v]) => v.line && k < d).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 2)
  return <Card className="oneline" title="Günden bir satır" icon={PenLine} right={<button className="lnk" onClick={() => go('diary')}>Günlük</button>}>
    <Grow className="in" value={dayOf(s, d).line} onChange={e => editDay(d, x => { x.line = e.target.value })} placeholder="Bugünden aklında ne kalsın?" aria-label="Günden bir satır" />
    {past.map(([k, v]) => <p key={k} className="sub"><b>{fmt(k, { day: 'numeric', month: 'short' })}</b> {v.line}</p>)}
  </Card>
}

export function Reading() {
  const s = useS(), d = today(), p = dayOf(s, d).pages, g = s.book.goal, wk = week(d).reduce((a, x) => a + dayOf(s, x).pages, 0)
  const add = (n: number) => editDay(d, x => { x.pages = Math.max(0, x.pages + n) })
  return <Card title="Okuma" icon={BookMarked} right={`hafta ${wk}`}>
    <input className="bare book" value={s.book.title} placeholder="Hangi kitap?" aria-label="Kitap adı" onChange={e => mut(s => { s.book.title = e.target.value })} />
    <div className="big"><Num v={p} /><small>/{g} sayfa</small></div><Bar pct={p / g} />
    <div className="mini wide">{[-5, 1, 5, 10].map(n => <button key={n} onClick={() => add(n)}>{n > 0 ? '+' : '−'}{Math.abs(n)}</button>)}</div>
  </Card>
}

export function Exams() {
  const s = useS(), l = nextExam(s).slice(0, 3)
  return <Card title="Sınavlar" icon={GraduationCap} right={<button className="lnk" onClick={() => go('courses')}>Dersler</button>}>
    {l.length ? <ul className="stk">{l.map(c => { const n = diffDays(today(), c.examDate!), m = courseMath(c), t = c.topics; return <li key={c.id}><b className="big"><Num v={n} /></b><div className="gr"><span>{c.name}</span><Bar pct={t.length ? t.filter(x => x.done).length / t.length : 0} /><small>{n === 0 ? 'Bugün' : 'gün kaldı'}{m.need !== null && (m.need > 100 ? ', geçmek için puan yetmiyor' : `, kalan sınavlardan ${Math.ceil(m.need)} lazım`)}</small></div></li> })}</ul>
      : <><p className="sub">Kaldığın dersleri ekle. Sınava kaç gün ve geçmek için kaç puan kaldığını burada gör.</p><div className="push"><Btn onClick={() => go('courses')}>Ders ekle</Btn></div></>}
  </Card>
}

export function Goals() {
  const s = useS(), gs = s.areas.flatMap(a => a.goals.map(g => ({ a, g }))).slice(0, 4)
  return <Card title="2027" icon={Target} right={<button className="lnk" onClick={() => go('year')}>Haritayı aç</button>}>
    {gs.length ? <div className="mac">{gs.map(({ a, g }) => <div key={g.id}><span>{g.title}<em>{a.title}, %{Math.round(goalPct(g) * 100)}</em></span><Bar pct={goalPct(g)} /></div>)}</div>
      : <div className="gdots">{s.areas.map(a => <button key={a.id} onClick={() => go('year')}><Ring pct={areaPct(a)} size={46} w={4}><Plus size={14} /></Ring>{a.title}</button>)}</div>}
  </Card>
}
