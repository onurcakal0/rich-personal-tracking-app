import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Mail as MailIcon, RefreshCw, ListPlus, ExternalLink, Check, ShieldAlert, GraduationCap, Wallet, CalendarClock, Briefcase, Package, User, Inbox, Unplug, type LucideIcon } from 'lucide-react'
import { useMail, refresh, connect, forget, openMail, THRESHOLD, type Mail } from '../mail'
import { isNative } from '../bridge'
import { useS, act, newTask } from '../store'
import { Card, Btn, Seg, Empty, Num, spring , Title } from '../ui'
import { go, useTick } from '../App'
import { iso, relDay, today } from '../lib/date'

const ICON: Record<string, LucideIcon> = { Güvenlik: ShieldAlert, Okul: GraduationCap, Ödeme: Wallet, Randevu: CalendarClock, İş: Briefcase, Kargo: Package, Kişisel: User, Diğer: Inbox }
const when = (n: number) => { const d = new Date(n), k = iso(d); return k === today() ? d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : relDay(k) }
const done = (id: string) => act('Arşivlendi, Gmail’de yerinde duruyor', s => { s.mail.done[id] = true })
const toTask = (m: Mail) => act('Görev eklendi', s => { s.tasks.unshift({ ...newTask(`${m.subject} (${m.from})`, today()), note: m.body.slice(0, 200) }); s.mail.done[m.id] = true })

function Gate({ small }: { small?: boolean }) {
  const { err, state } = useMail(), to = useS(s => s.weekly.to)
  const text = !isNative ? 'Posta paneli Rich uygulamasında çalışır, tarayıcıda değil.' : err || 'Rich gelen kutunu yalnızca okur, önemlileri ayırır. Hiçbir maili silmez, okundu yapmaz. İnceleme bu cihazda yapılır.'
  const b = isNative && <Btn kind="solid" icon={MailIcon} disabled={state === 'load'} onClick={() => connect(to)}>{state === 'load' ? 'Bağlanıyor' : 'Gmail’i bağla'}</Btn>
  return small ? <><p className="sub">{text}</p>{b && <div className="push">{b}</div>}</> : <Empty icon={MailIcon} title="Önemli mailler tek yerde" text={text}>{b}</Empty>
}

export function MailPage() {
  const { user, list, state, err, at } = useMail(), hid = useS(s => s.mail.done), [tab, setTab] = useState<'Önemli' | 'Diğer'>('Önemli'), [cat, setCat] = useState('Hepsi')
  useTick(60000)
  const open = list.filter(m => !hid[m.id]), imp = open.filter(m => m.score >= THRESHOLD), base = tab === 'Önemli' ? imp : open.filter(m => m.score < THRESHOLD)
  const cats = [...new Set(base.map(m => m.cat))], cur = cats.includes(cat) ? cat : 'Hepsi', l = base.filter(m => cur === 'Hepsi' || m.cat === cur)
  return <div className="page">
    <div className="ph"><Title>Posta</Title>{user && <div className="acts"><Btn icon={RefreshCw} disabled={state === 'load'} onClick={refresh}>{state === 'load' ? 'Bakılıyor' : 'Yenile'}</Btn><Btn icon={Unplug} label="Gmail bağlantısını kes" onClick={forget} /></div>}</div>
    {!user ? <Card><Gate /></Card> : <div className="bento">
      <Card className="s12 csum"><div className="sums"><div><b className="xl"><Num v={imp.length} /></b><span>önemli</span></div><div><b className="xl"><Num v={open.filter(m => m.unread).length} /></b><span>okunmamış</span></div><div><b className="xl"><Num v={open.length} /></b><span>son 14 gün</span></div></div><p className="sub mailat">{err || `${user}${at ? `, ${when(at)} itibarıyla` : ''}`}</p></Card>
      <Card className="s12" title={tab === 'Önemli' ? 'Önemli mailler' : 'Diğerleri'} icon={MailIcon} right={<Seg id="mt" value={tab} onChange={setTab} items={['Önemli', 'Diğer'] as const} />} i={1}>
        {cats.length > 1 && <div className="chips">{['Hepsi', ...cats].map(c => <button key={c} className={`chip ${c === cur ? 'on' : ''}`} onClick={() => setCat(c)}>{c}{c !== 'Hepsi' && ` ${base.filter(m => m.cat === c).length}`}</button>)}</div>}
        <ul className="mails"><AnimatePresence initial={false} mode="popLayout">{l.map((m, i) => { const I = ICON[m.cat] ?? Inbox; return <motion.li layout="position" key={m.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0, transition: { ...spring, delay: Math.min(i, 8) * .03 } }} exit={{ opacity: 0, x: 60 }} className={m.unread ? 'new' : ''}>
          <span className="tile"><I size={16} /></span><div className="gr"><div className="mh"><b>{m.from}</b><em>{when(m.at)}</em></div><strong>{m.subject}</strong><p>{m.body}</p>{m.why.length > 0 && tab === 'Önemli' && <small>Neden: {m.why.join(', ')}</small>}</div>
          <div className="mact"><Btn icon={ListPlus} label="Göreve çevir" onClick={() => toTask(m)} /><Btn icon={ExternalLink} label="Gmail’de aç" onClick={() => openMail(m)} /><Btn icon={Check} label="Tamam, listeden kaldır" onClick={() => done(m.id)} /></div></motion.li> })}</AnimatePresence></ul>
        {!l.length && <p className="sub">{state === 'load' ? 'Gelen kutuna bakılıyor.' : tab === 'Önemli' ? 'Bekleyen önemli mail yok.' : 'Burası boş.'}</p>}</Card></div>}
  </div>
}

export function MailCard() {
  const { user, list, state } = useMail(), hid = useS(s => s.mail.done), l = list.filter(m => !hid[m.id] && m.score >= THRESHOLD)
  return <Card title="Önemli mailler" icon={MailIcon} right={<button className="lnk" onClick={() => go('mail')}>{user ? `Posta (${l.length})` : 'Posta'}</button>}>
    {!user ? <Gate small /> : l.length ? <ul className="rows">{l.slice(0, 4).map(m => <li key={m.id}><Btn kind="bare" icon={ICON[m.cat] ?? Inbox} label="Gmail’de aç" onClick={() => openMail(m)} /><span className="gr one"><b>{m.from}</b><small>{m.subject}</small></span><em>{when(m.at)}</em><Btn kind="bare" icon={Check} label="Tamam" onClick={() => done(m.id)} /></li>)}</ul> : <p className="sub">{state === 'load' ? 'Bakılıyor.' : 'Bekleyen önemli mail yok.'}</p>}
  </Card>
}
