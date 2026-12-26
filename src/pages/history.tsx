import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, History, Mail, Eye, Send, Check, Droplet, Moon, Timer, Apple, Dumbbell, HeartPulse, BookOpen, Wallet, BookMarked, ListChecks, Repeat, Trophy, Pill, type LucideIcon } from 'lucide-react'
import { useS, mut, dayOf, dayScore, eventsOn, intake, volume, toast } from '../store'
import { Card, Btn, Ring, Num, Sheet, Field, Input, spring } from '../ui'
import { addDays, today, fmt, hm, nf, relDay, DAYS, dow, week, weekStart } from '../lib/date'
import { mailBody, sendWeek } from '../weekly'
import { ask, isMac, isNative } from '../bridge'
import { useMail, connect } from '../mail'

const MOOD = ['', 'Kötü', 'Düşük', 'İdare', 'İyi', 'Harika']
export function DayLog({ i }: { i?: number }) {
  const s = useS(), t = today(), [d, setD] = useState(t), [dir, setDir] = useState(0)
  const go = (n: string) => { setDir(n > d ? 1 : -1); setD(n) }
  const x = dayOf(s, d), sc = dayScore(s, d), ev = eventsOn(s.events, d), past = d <= t, ts = s.tasks.filter(k => k.date === d || (k.done && k.doneAt === d)), hb = s.habits.filter(h => h.log[d]), k = intake(s.meals, d), wo = s.workouts.filter(w => w.date === d), mo = s.money.filter(m => m.date === d), j = s.journal[d], top = x.top.filter(q => q.t), sp = s.supps.filter(q => q.log[d]), ch = s.challenges.filter(c => c.log[d])
  type L = { t: string; off?: boolean; e?: string }
  const lists: [string, LucideIcon, L[]][] = [['İlk 3', ListChecks, top.map(q => ({ t: q.t, off: q.d }))], ['Plan ve görevler', ListChecks, [...ev.map(e => ({ t: e.title, off: !!e.done[d], e: hm(e.start) })), ...ts.map(q => ({ t: q.title, off: q.done }))]], ['Alışkanlıklar', Repeat, hb.map(h => ({ t: h.title, off: true }))], ['Meydan okuma', Trophy, ch.map(c => ({ t: c.title, off: true }))], ['Takviyeler', Pill, sp.map(q => ({ t: q.name, off: true }))]]
  const nums: [string, LucideIcon, string][] = ([['Su', Droplet, x.water ? `${x.water} bardak` : ''], ['Uyku', Moon, x.sleep ? `${nf(x.sleep, 2)} saat` : ''], ['Odak', Timer, x.focus ? `${x.focus} dk` : ''], ['Kalori', Apple, k.k ? `${nf(k.k)} kcal` : ''], ['Spor', Dumbbell, wo.length ? `${wo[0].name}, ${volume(wo[0]) ? `${nf(volume(wo[0]))} kg` : `${wo[0].sets.length} set`}` : ''], ['Ruh hali', HeartPulse, x.mood ? MOOD[x.mood] : ''], ['Okuma', BookMarked, x.pages ? `${x.pages} sayfa` : ''], ['Harcama', Wallet, mo.some(m => m.dir === 'out') ? `${nf(mo.filter(m => m.dir === 'out').reduce((a, m) => a + m.amount, 0))} ₺` : '']] as [string, LucideIcon, string][]).filter(q => q[2])
  const has = nums.length || lists.some(q => q[2].length) || j?.body || j?.title || x.line
  return <Card className="s12 dlog" title="Gün gün" icon={History} i={i} right={<div className="pm">{d !== t && <Btn onClick={() => go(t)}>Bugün</Btn>}<Btn icon={ChevronLeft} label="Önceki gün" onClick={() => go(addDays(d, -1))} /><Btn icon={ChevronRight} label="Sonraki gün" onClick={() => go(addDays(d, 1))} /></div>}>
    <div className="dstrip"><Btn kind="bare" icon={ChevronLeft} label="Önceki hafta" onClick={() => go(addDays(d, -7))} />{week(d).map(q => { const z = q <= t ? dayScore(s, q).pct : 0; return <button key={q} className={`${q === d ? 'on' : ''} ${q === t ? 'now' : ''}`} onClick={() => q !== d && go(q)} aria-label={fmt(q, { weekday: 'long', day: 'numeric', month: 'long' })} aria-pressed={q === d}>{q === d && <motion.span layoutId="dstrip" className="seg-p" transition={spring} />}<small>{DAYS[dow(q)]}</small><b>{+q.slice(8)}</b><i><u style={{ width: `${z * 100}%` }} /></i></button> })}<Btn kind="bare" icon={ChevronRight} label="Sonraki hafta" onClick={() => go(addDays(d, 7))} /></div>
    <AnimatePresence mode="wait" initial={false} custom={dir}><motion.div key={d} initial={{ opacity: 0, x: dir * 46 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -46 }} transition={{ duration: .17 }}>
      <div className="dl-h"><div className="gr"><div className="ttl">{fmt(d, { day: 'numeric', month: 'long', weekday: 'long' })}</div><p className="sub">{relDay(d)}{past && sc.all ? `, ${sc.all} şeyden ${sc.done} tanesi bitti` : ''}</p></div>{past && sc.all > 0 && <Ring pct={sc.pct} size={72} w={7}><b><Num v={Math.round(sc.pct * 100)} />%</b></Ring>}</div>
      {has ? <>{nums.length > 0 && <div className="dl-n">{nums.map(([l, I, v]) => <div key={l}><I size={16} /><small>{l}</small><b>{v}</b></div>)}</div>}
        <div className="dl-l">{lists.filter(q => q[2].length).map(([l, , r]) => <section key={l}><h3>{l}</h3><ul>{r.map((q, n) => <li key={n} className={q.off ? 'ok' : ''}><i>{q.off && <Check size={11} strokeWidth={3.4} />}</i><span>{q.t}</span>{q.e && <em>{q.e}</em>}</li>)}</ul></section>)}
          {(j?.body || j?.title || x.line) && <section className="dl-j"><h3><BookOpen size={14} />Günlük</h3>{j?.title && <b>{j.title}</b>}{j?.body && <p>{j.body}</p>}{x.line && <p>{x.line}</p>}</section>}</div></>
        : <p className="sub dl-e">{past ? 'Bu güne kayıt düşmemişsin.' : 'Bu gün için henüz plan yok.'}</p>}</motion.div></AnimatePresence></Card>
}

export function WeeklyCard({ i }: { i?: number }) {
  const s = useS(), { user, err, state } = useMail(), [pre, setPre] = useState(false), [busy, setBusy] = useState(false), w = s.weekly, mon = weekStart(today()), [doc, setDoc] = useState('')
  useEffect(() => { if (pre) setDoc(mailBody(useS.getState(), mon)) }, [pre])
  const flip = async () => { const on = !w.on; try { await ask('weekly', { on }); mut(s => { s.weekly.on = on; s.weekly.since = new Date().toISOString() }); toast(on ? 'Her pazar 20:00’de gelecek' : 'Haftalık mail kapandı') } catch (e) { toast((e as Error).message) } }
  const send = async () => { setBusy(true); try { await sendWeek(mon, false); toast(`${w.to} adresine gönderildi`) } catch (e) { toast((e as Error).message) } setBusy(false) }
  return <Card className="s5" title="Haftalık mail" icon={Mail} right={<input type="checkbox" className="sw" checked={w.on} disabled={!user || !isMac} aria-label="Haftalık mail" onChange={flip} />} i={i}>
    <p className="sub">{!isMac ? 'Haftalık mail Mac’teki Rich’ten gider. Ayarını orada yap.' : !user ? 'Her pazar 20:00’de tüm panellerin kısa özeti gelir. Göndermek için Gmail’i bir kez bağla.' : w.on ? 'Her pazar 20:00’de gelir. Rich kapalı olsa da gider. Mac kapalıysa ilk açılışta gönderilir.' : 'Bağlı. Sağ üstten aç, her pazar 20:00’de gelsin.'}{err && ` ${err}`}</p>
    <Field label="Nereye"><Input type="email" value={w.to} onChange={e => mut(s => { s.weekly.to = e.target.value.trim() })} /></Field>
    <div className="acts push">{isMac && !user && <Btn kind="solid" icon={Mail} disabled={state === 'load'} onClick={() => connect(w.to)}>{state === 'load' ? 'Bağlanıyor' : 'Gmail’i bağla'}</Btn>}<Btn icon={Eye} onClick={() => setPre(true)}>Bu haftayı gör</Btn>{user && <Btn icon={Send} disabled={busy} onClick={send}>{busy ? 'Gidiyor' : 'Şimdi gönder'}</Btn>}</div>
    <Sheet open={pre} onClose={() => setPre(false)} title="Mail böyle görünecek" wide><div className="mailpre" dangerouslySetInnerHTML={{ __html: doc }} /></Sheet>
  </Card>
}

