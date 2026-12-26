import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Search, X, Palette, Flame, Play, Check, type LucideIcon } from 'lucide-react'
import { useS, dayScore, eventsOn, intake, nextExam, targets, areaPct } from './store'
import { useGit, perDay, stats, weeks } from './git'
import { useMusic } from './music'
import { useMail, THRESHOLD } from './mail'
import { Emblem, useXP } from './game'
import { Figure } from './figure'
import { byName } from './lib/exercises'
import { titleOf } from './lib/xp'
import { Num, Ring, spring } from './ui'
import { VIEWS, go, type View } from './App'
import { dow, diffDays, fmt, hm, nf, nowMin, today } from './lib/date'

/** Every section as a live tile: it shows what waits inside, not just its name. */
export function Menu({ open, onClose, view, onSearch, onLook }: { open: boolean; onClose: () => void; view: View; onSearch: () => void; onLook: () => void }) {
  const at = useRef<[number, number]>([0, 0])
  if (open && !at.current[0]) { const r = document.getElementById('menub')?.getBoundingClientRect(); at.current = r ? [r.left + r.width / 2, r.top + r.height / 2] : [innerWidth / 2, innerHeight] }
  useEffect(() => { if (!open) { at.current = [0, 0]; return } const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; addEventListener('keydown', k); document.body.style.overflow = 'hidden'; return () => { removeEventListener('keydown', k); document.body.style.overflow = '' } }, [open])
  const [x, y] = at.current, big = typeof innerWidth === 'number' ? Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) : 2000
  return <AnimatePresence>{open && <motion.div className="mn" role="dialog" aria-label="Bölümler" aria-modal initial={{ clipPath: `circle(24px at ${x}px ${y}px)`, opacity: .6 }} animate={{ clipPath: `circle(${big + 20}px at ${x}px ${y}px)`, opacity: 1 }} exit={{ clipPath: `circle(0px at ${x}px ${y}px)`, opacity: .8 }} transition={{ duration: .5, ease: [.6, 0, .15, 1] }}>
    <Tiles view={view} pick={v => { onClose(); go(v) }} />
    <div className="mn-b"><button className="mn-s" onClick={onSearch}><Search size={18} />Ara ya da ekle</button><button onClick={onLook} aria-label="Görünüm"><Palette size={20} /></button><button className="mn-x" onClick={onClose} aria-label="Kapat"><X size={21} /></button></div>
  </motion.div>}</AnimatePresence>
}

function Tiles({ view, pick }: { view: View; pick: (v: View) => void }) {
  const s = useS(), d = today(), sc = dayScore(s), { lv, pct, day } = useXP(), g = useGit(), n = useMemo(() => perDay(g), [g.commits, g.graph]), gs = useMemo(() => stats(n), [n]), wk = weeks(n, 16), mx = Math.max(1, ...wk.map(w => w.c)), t = useMusic(m => m.t), mail = useMail(), hid = s.mail.done
  const now = nowMin(), next = eventsOn(s.events, d).find(e => e.start > now && !e.done[d]), prog = s.program.days.find(p => p.dow === dow(d)), did = s.workouts.some(w => w.date === d), kc = intake(s.meals, d).k, tg = targets(s.profile).k, ex = nextExam(s)[0], fails = s.courses.filter(c => c.status === 'Kaldım').length, to27 = diffDays(d, '2027-01-01'), j = s.journal[d], out = s.money.filter(m => m.dir === 'out' && m.date.startsWith(d.slice(0, 7))).reduce((a, m) => a + m.amount, 0), imp = mail.list.filter(m => m.score >= THRESHOLD && !hid[m.id]).length, open = s.pitems.filter(p => !p.done && p.kind !== 'note').length, last = [...s.pages].sort((a, b) => b.updated.localeCompare(a.updated))[0], play = !!t.name && t.on, goals = s.areas.reduce((a, x) => a + x.goals.length, 0)
  let i = 0
  const T = ({ v, cls = '', children, note }: { v: View; cls?: string; children?: ReactNode; note?: ReactNode }) => { const V = VIEWS.find(x => x.id === v)!, I: LucideIcon = V.i, k = i++; return <motion.button className={`tl ${cls} ${v === view ? 'on' : ''}`} onClick={() => pick(v)} initial={{ opacity: 0, scale: .6, y: 50 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ ...spring, stiffness: 300, damping: 24, delay: .1 + (13 - Math.min(13, k)) * .018 }} whileTap={{ scale: .95 }}><span className="tl-h"><I size={16} />{V.l}</span>{children}{note !== undefined && <small>{note}</small>}</motion.button> }
  return <div className="tls">
    {T({ v: 'today', cls: 'xl2 a', children: <><div className="tl-d"><b><Num v={+d.slice(8)} /></b>{fmt(d, { month: 'long' })}</div><Ring pct={sc.pct} size={64} w={6}><b><Num v={sc.done} /><i>/{sc.all}</i></b></Ring></>, note: sc.all ? sc.done === sc.all ? 'hepsi bitti' : `${sc.all - sc.done} şey kaldı` : 'gün boş' })}
    {T({ v: 'level', cls: 'b', children: <div className="tl-r"><Emblem lv={lv} size={42} /><span><b>{titleOf(lv)}</b><u><s style={{ width: `${pct * 100}%` }} /></u></span></div> })}
    {T({ v: 'projects', cls: 'c', children: <div className="tl-r"><span className="tl-c" aria-hidden>{wk.map(w => <i key={w.w} style={{ height: `${10 + w.c / mx * 90}%` }} />)}</span><b className="n"><Num v={gs.week} /></b></div>, note: open ? `${open} açık iş` : gs.streak > 1 ? `${gs.streak} gün seri` : 'commit, bu hafta' })}
    {T({ v: 'music', cls: play ? 'w4 mu' : 'd', children: play ? <div className="tl-r">{t.art && <img src={t.art} alt="" />}<span><b>{t.name}</b><small>{t.artist}</small></span><em className={t.playing ? 'eq' : ''}>{t.playing ? <><i /><i /><i /></> : <Play size={17} fill="currentColor" />}</em></div> : undefined, note: play ? undefined : 'şu an sessiz' })}
    {T({ v: 'week', cls: 'a', children: <b className="n">{next ? hm(next.start) : '–'}</b>, note: next ? next.title : 'plan yok' })}
    {T({ v: 'sport', cls: 'b fg', children: <><b className="m">{did ? 'Bitti' : prog?.name ?? (s.program.days.length ? 'Dinlenme' : 'Program kur')}</b><Figure x={byName.get(prog?.ex[0]?.name ?? 'Squat') ?? byName.get('Squat')!} size={82} /></>, note: did ? <><Check size={13} />bugün tamam</> : prog ? `${prog.ex.length} hareket` : 'bugün' })}
    {T({ v: 'food', cls: 'd', children: <><b className="n"><Num v={Math.round(Math.max(0, tg - kc))} /></b><u><s style={{ width: `${Math.min(1, kc / tg) * 100}%` }} /></u></>, note: 'kcal kaldı' })}
    {T({ v: 'courses', cls: 'c', children: <b className="n">{ex ? <Num v={diffDays(d, ex.examDate!)} /> : fails || '–'}</b>, note: ex ? `gün, ${ex.name}` : fails ? 'kaldığım ders' : 'ders ekle' })}
    {T({ v: 'year', cls: 'a', children: <div className="tl-o" aria-hidden>{s.areas.slice(0, 7).map((a, k, l) => <i key={a.id} style={{ '--r': `${k / l.length * 360}deg`, '--q': .3 + areaPct(a) * .7 } as React.CSSProperties} />)}<b /></div>, note: to27 > 0 ? `${to27} gün sonra` : `${goals} hedef` })}
    {T({ v: 'diary', cls: 'd', children: <b className="m">{j?.title || (j?.body ? 'Yazıldı' : 'Bugün boş')}</b>, note: j?.body ? `${j.body.trim().split(/\s+/).length} kelime` : 'bir satır yeter' })}
    {T({ v: 'notes', cls: 'b', children: <b className="m">{last?.title || 'Yeni sayfa'}</b>, note: `${s.pages.length} sayfa` })}
    {T({ v: 'money', cls: 'c', children: <b className="n">{nf(out)}<i>₺</i></b>, note: s.budget ? `${nf(Math.max(0, s.budget - out))} ₺ kaldı` : 'bu ay giden' })}
    {T({ v: 'mail', cls: 'a', children: <b className="n">{mail.user ? <Num v={imp} /> : '–'}</b>, note: mail.user ? 'önemli mail' : 'bağlı değil' })}
    {T({ v: 'me', cls: play ? 'b' : 'b w4', children: <b className="m">{s.profile.name || 'Ben'}</b>, note: <><Flame size={13} />{day.chain} gün zincir</> })}
  </div>
}
