import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BookOpen, ChevronLeft, ChevronRight, Shuffle, CalendarDays, Heart, Search, Trash2 } from 'lucide-react'
import { useS, mut, act, dayOf, editDay } from '../store'
import { Card, Btn, Grow, Num, soft , Title } from '../ui'
import { today, addDays, fmt, iso, dow, DAYS, parseISO, relDay } from '../lib/date'
import { fold } from '../lib/foods'

const ASK = ['Bugün seni ne gülümsetti?', 'Neyi farklı yapardın?', 'Kime teşekkür etmek istersin?', 'Bugün ne öğrendin?', 'Yarın için tek bir şey seç. Neden o?', 'Seni ne yordu, ne dinlendirdi?', 'Bir yıl sonraki sen bugüne ne der?', 'Ertelediğin şeyin ilk adımı ne?', 'Bugün cesur olduğun an hangisiydi?', 'Kafanda dönüp duran cümle ne?']
const MOOD = ['Kötü', 'Düşük', 'İdare', 'İyi', 'Harika']

export function Diary() {
  const s = useS(), t = today()
  const [d, setD] = useState(() => { const x = sessionStorage.getItem('diary'); sessionStorage.removeItem('diary'); return x ?? t }), [m, setM] = useState(d.slice(0, 7)), [ask, setAsk] = useState(new Date().getDate() % ASK.length), [q, setQ] = useState('')
  const j = s.journal[d] ?? { title: '', body: '', grat: ['', '', ''], at: '' }
  const has = (k: string) => { const x = s.journal[k]; return !!x && !!(x.title || x.body || x.grat.some(Boolean)) }
  const ed = (fn: (x: typeof j) => void) => mut(s => { s.journal[d] ??= { title: '', body: '', grat: ['', '', ''], at: '' }; fn(s.journal[d]); s.journal[d].at = new Date().toISOString() })
  const pick = (k: string) => { setD(k); setM(k.slice(0, 7)) }
  const first = m + '-01', cells = Array.from({ length: 42 }, (_, i) => addDays(first, i - dow(first)))
  const shift = (n: number) => { const x = parseISO(first); x.setMonth(x.getMonth() + n); setM(iso(x).slice(0, 7)) }
  const words = j.body.trim() ? j.body.trim().split(/\s+/).length : 0, mood = dayOf(s, d).mood
  const l = Object.keys(s.journal).filter(k => has(k) && fold(s.journal[k].title + ' ' + s.journal[k].body).includes(fold(q))).sort().reverse()
  let run = 0; for (let k = has(t) ? t : addDays(t, -1); has(k); k = addDays(k, -1)) run++
  return (
    <div className="page"><div className="ph"><Title>Günlük</Title><p className="sub">{run > 0 && `${run} gündür yazıyorsun`}</p></div>
      <div className="bento">
        <Card className="s8 entry"><AnimatePresence mode="wait"><motion.div key={d} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .18 }}>
          <div className="en-h"><Btn icon={ChevronLeft} label="Önceki gün" onClick={() => pick(addDays(d, -1))} /><b>{fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</b><Btn icon={ChevronRight} label="Sonraki gün" disabled={d >= t} onClick={() => pick(addDays(d, 1))} /><span className="gr" /><small>{words ? `${words} kelime` : ''}</small>{has(d) && <Btn kind="bare" icon={Trash2} label="Bu günü sil" onClick={() => act('Günlük sayfası silindi', s => { delete s.journal[d] })} />}</div>
          <input className="bare en-t" value={j.title} placeholder="Güne bir ad ver" aria-label="Başlık" onChange={e => ed(x => { x.title = e.target.value })} />
          <Grow className="bare en-b" value={j.body} placeholder={ASK[ask]} aria-label="Günlük metni" onChange={e => ed(x => { x.body = e.target.value })} />
          {!j.body && <button className="lnk shuf" onClick={() => setAsk((ask + 1) % ASK.length)}><Shuffle size={13} />Başka soru</button>}
          <div className="moods">{MOOD.map((w, i) => <button key={w} className={mood === i + 1 ? 'on' : ''} aria-pressed={mood === i + 1} onClick={() => editDay(d, x => { x.mood = x.mood === i + 1 ? 0 : i + 1 })}>{w}</button>)}</div></motion.div></AnimatePresence></Card>
        <div className="s4 stack">
          <Card title={fmt(first, { month: 'long', year: 'numeric' })} icon={CalendarDays} right={<div className="pm"><Btn icon={ChevronLeft} label="Önceki ay" onClick={() => shift(-1)} /><Btn icon={ChevronRight} label="Sonraki ay" onClick={() => shift(1)} disabled={m >= t.slice(0, 7)} /></div>} i={1}>
            <div className="mcal">{DAYS.map(x => <small key={x}>{x}</small>)}{cells.map(k => <button key={k} disabled={k > t} data-m={dayOf(s, k).mood || undefined} className={`${k.startsWith(m) ? '' : 'out'} ${has(k) ? 'has' : ''} ${k === d ? 'sel' : ''}`} onClick={() => pick(k)} aria-label={fmt(k, { day: 'numeric', month: 'long' })}>{k === d && <motion.i layoutId="mcal" transition={soft} />}<span>{+k.slice(8)}</span></button>)}</div></Card>
          <Card title="İyi ki" icon={Heart} right="üç şey" i={2}><ul className="rows">{[0, 1, 2].map(i => <li key={i}><b className="dim"><Num v={i + 1} /></b><input className="bare" value={j.grat[i]} placeholder={['İyi ki…', 'Bir tane daha', 'Ve küçük bir şey'][i]} aria-label={`İyi ki ${i + 1}`} onChange={e => ed(x => { x.grat[i] = e.target.value })} /></li>)}</ul></Card>
        </div>
        <Card className="s12" title="Sayfalar" icon={BookOpen} right={<div className="srch sm"><Search size={14} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Günlükte ara" aria-label="Günlükte ara" /></div>} i={3}>
          {l.length ? <div className="ens">{l.slice(0, 24).map(k => <button key={k} onClick={() => { pick(k); scrollTo({ top: 0, behavior: 'smooth' }) }}><small>{relDay(k)}</small><b>{s.journal[k].title || 'Adsız gün'}</b><p>{s.journal[k].body.slice(0, 130)}</p></button>)}</div> : <p className="sub">{q ? 'Eşleşen sayfa yok.' : 'Yazdıkça burada birikir.'}</p>}</Card>
      </div></div>
  )
}
