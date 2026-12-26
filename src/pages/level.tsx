import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Crown, Flame, Lock, Radar as RadarIcon, Sparkles, Check, ScrollText, ChevronRight, Plus } from 'lucide-react'
import { useS, toggleQuest } from '../store'
import { ATTRS, CHAIN_MIN, MAX, TIERS, attrs, dayXP, quests, startOf, tierOf, titleOf } from '../lib/xp'
import { Emblem, MemberCard, useXP } from '../game'
import { Card, Num, Bar, Btn, Ring, Title, soft, spring } from '../ui'
import { QuestSheet } from '../quests'
import { DAYS, addDays, dow, fmt, nf, today, weekStart } from '../lib/date'
import { go, type View } from '../App'

export function LevelPage() {
  const s = useS(), { xp, lv, into, need, pct, day } = useXP(), [tier, setTier] = useState(tierOf(lv))
  const st = useMemo(() => attrs(s), [s]), T = TIERS[tier]
  return <div className="page"><div className="ph"><Title>Seviye</Title><p className="sub">{day.chain > 0 ? `${day.chain} günlük zincirdesin` : `Bugün ${CHAIN_MIN} XP topla, zincir başlasın`}</p></div>
    <div className="bento">
      <Card className="s5 lvcard"><MemberCard /></Card>
      <Card className="s7 lvmain"><div className="lv-h"><Emblem lv={lv} size={128} live /><div className="gr"><small>Seviye <Num v={lv} /></small><h2 className="lv-t">{titleOf(lv)}</h2><p className="sub">{lv >= MAX ? 'Tepedesin. Buradan sonrası rekor.' : <>Sonraki unvan <b>{titleOf(lv + 1)}</b>, <Num v={need - into} /> XP kaldı</>}</p></div></div>
        <div className="lv-bar"><Bar pct={pct} h={16} /><div><span><Num v={into} />/{nf(need)}</span><span>toplam <Num v={xp} /> XP</span></div></div>
        <div className="lv-3"><div><b className="big"><Num v={day.xp} /></b><small>bugün</small></div><div><b className="big"><Num v={day.chain} /><Flame size={22} /></b><small>günlük zincir</small></div><div><b className="big"><Num v={Math.max(day.xp, ...Object.values(s.xpLog), 0)} /></b><small>en iyi gün</small></div></div></Card>
      <QuestsCard cls="s5" i={1} />
      <Card className="s7" title="Bugün kazandıkların" icon={ScrollText} right={`+${day.xp} XP`} i={2}>{day.g.length ? <ul className="rows gains scroll">{[...day.g].sort((a, b) => b.xp - a.xp).map((g, i) => <motion.li key={g.t + i} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: Math.min(i, 10) * .03 }}><span className="gr">{g.t}<small>{g.a}</small></span><b className="xpb">+{g.xp}</b></motion.li>)}</ul> : <p className="sub">Henüz boş. Bir alışkanlık işaretlemek 10 XP, antrenman en az 50 XP.</p>}</Card>
      <ChainCard cls="s7" i={3} />
      <Card className="s5" title="Gücün nereden" icon={RadarIcon} i={4}><Radar v={st} /></Card>
      <Card className="s12 ladder" title="Unvan merdiveni" icon={Crown} right={`${Math.min(lv, MAX)}/${MAX}`} i={5}>
        <div className="tiers">{TIERS.map((t, i) => <button key={t.n} className={i === tier ? 'on' : ''} aria-pressed={i === tier} onClick={() => setTier(i)}>{i === tier && <motion.span layoutId="tier" className="seg-p" transition={spring} />}<Emblem lv={i * 6 + 1} size={44} /><b>{t.n}</b>{i > tierOf(lv) && <Lock size={12} />}</button>)}</div>
        <AnimatePresence mode="wait"><motion.ol key={tier} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .18 }}>{T.t.map((n, i) => { const l = tier * 6 + i + 1, ok = lv >= l, cur = lv === l || (l === MAX && lv > MAX); return <li key={n} className={`${ok ? 'ok' : ''} ${cur ? 'cur' : ''}`} style={{ '--h': `${i * 9}px` } as React.CSSProperties}><Emblem lv={l} size={cur ? 74 : 58} live={cur} /><small>{l}. seviye</small><b>{n}</b><em>{ok ? cur ? 'şu an sen' : 'geçtin' : `${nf(startOf(l))} XP`}</em></li> })}</motion.ol></AnimatePresence></Card>
    </div></div>
}

export function QuestsCard({ cls = '', i }: { cls?: string; i?: number }) {
  const s = useS(), q = useMemo(() => quests(s), [s]), n = q.filter(x => x.pct >= 1).length, [open, setOpen] = useState(false)
  return <Card className={`quests ${cls}`} title="Günün görevleri" icon={Sparkles} right={<span className="wgt">{q.length > 0 && <span>{n}/{q.length}</span>}<button className="lnk" onClick={() => setOpen(true)}>Düzenle</button></span>} i={i}><ul className="qs">{q.map(x => { const ok = x.pct >= 1; return <motion.li key={x.id} layout className={ok ? 'ok' : ''} animate={ok ? { scale: [1, 1.03, 1] } : {}}><button aria-pressed={x.go ? undefined : ok} onClick={() => x.go ? go(x.go as View) : toggleQuest(x.id)}><i style={{ width: `${Math.min(1, x.pct) * 100}%` }} /><span className="qc">{ok ? <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={spring}><Check size={14} strokeWidth={3.4} /></motion.span> : x.go ? <ChevronRight size={14} /> : null}</span><b>{x.t}</b><em>+{x.xp} XP</em></button></motion.li> })}</ul>
    {!q.length && <p className="sub">{s.quests.length ? 'Bugün için görev yok.' : 'Görevlerini sen belirle, XP’sini uygulama hesaplasın.'}</p>}
    <div className="acts"><Btn icon={Plus} onClick={() => setOpen(true)}>Görev ekle</Btn></div><QuestSheet open={open} onClose={() => setOpen(false)} /></Card>
}

/** Links of a real chain: a day under the threshold leaves a gap. */
export function ChainCard({ cls = '', i }: { cls?: string; i?: number }) {
  const s = useS(), t = today(), [off, setOff] = useState(0), start = addDays(weekStart(t), -28 - off * 35), live = dayXP(s, t)
  const v = (d: string) => d === t ? live.xp : s.xpLog[d] ?? 0, days = Array.from({ length: 35 }, (_, k) => addDays(start, k)), first = Object.keys(s.xpLog).filter(d => s.xpLog[d] > 0).sort()[0] ?? t
  return <Card className={`chainc ${cls}`} title="Zinciri kırma" icon={Flame} right={<span className="wgt"><button className="lnk" onClick={() => setOff(off + 1)}>Önceki</button>{off > 0 && <button className="lnk" onClick={() => setOff(off - 1)}>Sonraki</button>}</span>} i={i}>
    <div className="chn"><div className="chn-d">{DAYS.map(d => <small key={d}>{d}</small>)}</div>{[0, 1, 2, 3, 4].map(w => <div key={w} className="chn-w">{days.slice(w * 7, w * 7 + 7).map((d, k) => { const ok = v(d) >= CHAIN_MIN, next = k < 6 && v(days[w * 7 + k + 1]) >= CHAIN_MIN; return <div key={d} className={`lk ${ok ? 'on' : ''} ${ok && next ? 'join' : ''} ${d === t ? 'now' : ''} ${d > t ? 'fut' : ''} ${d < first ? 'pre' : ''}`} title={`${fmt(d, { day: 'numeric', month: 'long' })}: ${v(d)} XP`}><motion.span initial={{ scale: .5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ ...soft, delay: (w * 7 + k) * .012 }}>{ok ? v(d) : +d.slice(8)}</motion.span></div> })}</div>)}</div>
    <p className="sub">Günde {CHAIN_MIN} XP bir halka ekler. Zincir uzadıkça her gün ek XP gelir, 10. günden sonra günde +50.{live.xp < CHAIN_MIN && <> Bugünün halkası için <b>{CHAIN_MIN - live.xp} XP</b> kaldı.</>}</p></Card>
}

function Radar({ v }: { v: Record<string, number> }) {
  const mx = Math.max(50, ...Object.values(v)), R = 88, c = 150, pt = (i: number, r: number) => { const q = -Math.PI / 2 + i / ATTRS.length * Math.PI * 2; return [c + Math.cos(q) * r, 128 + Math.sin(q) * r] }
  const k = (n: number) => R * Math.max(.06, Math.sqrt(n / mx))
  return <svg viewBox="-24 0 348 256" className="wheel" role="img" aria-label={ATTRS.map(a => `${a} ${v[a]} XP`).join(', ')}>{[.25, .5, .75, 1].map(r => <polygon key={r} className="web" points={ATTRS.map((_, i) => pt(i, R * r).join()).join(' ')} />)}{ATTRS.map((a, i) => <line key={a} className="web" x1={c} y1={128} x2={pt(i, R)[0]} y2={pt(i, R)[1]} />)}
    <motion.polygon className="area" initial={{ points: ATTRS.map(() => `${c},128`).join(' ') }} animate={{ points: ATTRS.map((a, i) => pt(i, k(v[a])).map(z => z.toFixed(1)).join()).join(' ') }} transition={soft} />
    {ATTRS.map((a, i) => { const [x, y] = pt(i, R + 20); return <text key={a} x={x} y={y + 4} textAnchor={Math.abs(x - c) < 9 ? 'middle' : x > c ? 'start' : 'end'}>{a} <tspan>{nf(v[a])}</tspan></text> })}</svg>
}

export function LevelCard() {
  const { lv, pct, need, into, day } = useXP()
  return <Card className="lvhome" title="Seviye" icon={Crown} right={<button className="lnk" onClick={() => go('level')}>Merdiven</button>}><div className="food-b"><Ring pct={pct} size={104} w={8}><Emblem lv={lv} size={66} live /></Ring><div className="gr lvh"><small>Seviye {lv}</small><div className="ttl">{titleOf(lv)}</div><p className="sub"><Num v={need - into} /> XP kaldı, bugün +<Num v={day.xp} /></p></div></div></Card>
}
