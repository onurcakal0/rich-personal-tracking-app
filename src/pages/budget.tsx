import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Wallet, ChevronLeft, ChevronRight, PieChart, Repeat, Receipt, Trash2, BarChart3, Plus } from 'lucide-react'
import { useS, mut, act, guessCat } from '../store'
import { Card, Btn, Seg, Num, Ring, Bar, NumIn, Input, Columns, Adder , Title } from '../ui'
import { today, fmt, iso, parseISO, uid, nf, relDay } from '../lib/date'

const CATS = ['Market', 'Yemek', 'Ulaşım', 'Okul', 'Eğlence', 'Sağlık', 'Giyim', 'Fatura', 'Diğer']
export function Budget() {
  const s = useS(), t = today(), [m, setM] = useState(t.slice(0, 7)), [dir, setDir] = useState<'out' | 'in'>('out'), [amt, setAmt] = useState(0), [ti, setTi] = useState(''), [cat, setCat] = useState<string | null>(null)
  const shift = (k: string, n: number) => { const d = parseISO(k + '-01'); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7) }
  const l = s.money.filter(x => x.date.startsWith(m)).sort((a, b) => b.date.localeCompare(a.date)), sum = (k: string, d: 'in' | 'out') => s.money.filter(x => x.date.startsWith(k) && x.dir === d).reduce((a, x) => a + x.amount, 0)
  const out = sum(m, 'out'), inn = sum(m, 'in'), fix = s.subs.reduce((a, x) => a + x.amount, 0), left = s.budget - out
  const cats = Object.entries(l.filter(x => x.dir === 'out').reduce<Record<string, number>>((a, x) => { a[x.cat] = (a[x.cat] ?? 0) + x.amount; return a }, {})).sort((a, b) => b[1] - a[1])
  const hist = Array.from({ length: 6 }, (_, i) => { const k = shift(m, i - 5); return { l: fmt(k + '-01', { month: 'short' }), v: sum(k, 'out'), full: fmt(k + '-01', { month: 'long', year: 'numeric' }), now: k === m } })
  const days = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(), rest = m === t.slice(0, 7) ? days - +t.slice(8) + 1 : 0
  const add = () => { if (!amt) return; const c = dir === 'in' ? 'Gelir' : cat ?? guessCat(ti); const date = m === t.slice(0, 7) ? t : `${m}-${m < t ? String(days).padStart(2, '0') : '01'}`; act(dir === 'in' ? 'Gelir eklendi' : 'Harcama eklendi', s => { s.money.unshift({ id: uid(), date, title: ti.trim() || c, amount: amt, dir, cat: c }) }); setAmt(0); setTi(''); setCat(null) }
  return (
    <div className="page"><div className="ph"><Title>Bütçe</Title><div className="pm"><Btn icon={ChevronLeft} label="Önceki ay" onClick={() => setM(shift(m, -1))} /><b className="dlab">{fmt(m + '-01', { month: 'long', year: 'numeric' })}</b><Btn icon={ChevronRight} label="Sonraki ay" disabled={m >= t.slice(0, 7)} onClick={() => setM(shift(m, 1))} /></div></div>
      <div className="bento">
        <Card className="s5" title="Bu ay" icon={Wallet} right={<span className="wgt">bütçe <NumIn v={s.budget} max={1e9} on={n => mut(s => { s.budget = n })} suffix="₺" aria-label="Aylık bütçe" /></span>}>
          <div className="food-b"><Ring pct={s.budget ? out / s.budget : 0} size={150} w={12}><b className="lgx"><Num v={Math.round(s.budget ? Math.abs(left) : out)} /></b><small>{s.budget ? left >= 0 ? '₺ kaldı' : '₺ aşıldı' : '₺ harcandı'}</small></Ring>
            <dl className="kv"><div><dt>Giden</dt><dd><Num v={Math.round(out)} /> ₺</dd></div><div><dt>Gelen</dt><dd><Num v={Math.round(inn)} /> ₺</dd></div>{s.budget > 0 && rest > 0 && left > 0 && <div><dt>Günlük pay</dt><dd><Num v={Math.round(left / rest)} /> ₺</dd></div>}</dl></div></Card>
        <Card className="s7 madd" title="Yeni kayıt" icon={Plus} right={<Seg id="dir" value={dir} onChange={setDir} items={[{ v: 'out', l: 'Gider' }, { v: 'in', l: 'Gelir' }]} />} i={1}>
          <form onSubmit={e => { e.preventDefault(); add() }}><div className="amt"><NumIn v={amt} max={1e9} on={setAmt} suffix="₺" aria-label="Tutar" /><Input value={ti} onChange={e => setTi(e.target.value)} placeholder={dir === 'out' ? 'Nereye?' : 'Nereden?'} aria-label="Açıklama" /><Btn kind="solid" type="submit" disabled={!amt}>Ekle</Btn></div>
            {dir === 'out' && <div className="chips">{CATS.map(c => { const on = (cat ?? (ti ? guessCat(ti) : '')) === c; return <button type="button" key={c} className={`chip ${on ? 'on' : ''}`} onClick={() => setCat(cat === c ? null : c)}>{c}</button> })}</div>}</form></Card>
        <Card className="s7 r2" title="Kayıtlar" icon={Receipt} right={`${l.length} kayıt`} i={2}><ul className="rows scroll tall"><AnimatePresence initial={false} mode="popLayout">{l.map(x => <motion.li layout="position" key={x.id} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }}><span className="gr">{x.title}<small>{x.cat}, {relDay(x.date)}</small></span><b className={x.dir === 'in' ? 'inn' : ''}>{x.dir === 'in' ? '+' : '−'}{nf(x.amount, 2)} ₺</b><Btn kind="bare" icon={Trash2} label="Sil" onClick={() => act('Kayıt silindi', s => { s.money = s.money.filter(y => y.id !== x.id) })} /></motion.li>)}</AnimatePresence>{!l.length && <li className="hint">Bu ay kayıt yok. Ana sayfada “250 tl market” yazman da yeter.</li>}</ul></Card>
        <Card className="s5" title="Nereye gitti" icon={PieChart} i={3}>{cats.length ? <div className="mac">{cats.map(([c, v]) => <div key={c}><span>{c}<em>{nf(v)} ₺, %{Math.round(v / out * 100)}</em></span><Bar pct={v / cats[0][1]} h={8} /></div>)}</div> : <p className="sub">Harcama ekledikçe kategoriler sıralanır.</p>}</Card>
        <Card className="s5" title="Altı ay" icon={BarChart3} right="gider" i={4}><Columns data={hist} goal={s.budget || undefined} unit="₺" h={100} fmtV={n => nf(n)} /></Card>
        <Card className="s12" title="Abonelik ve sabit gider" icon={Repeat} right={fix ? `ayda ${nf(fix, 2)} ₺` : undefined} i={5}><div className="subsg">{s.subs.map(x => <div key={x.id} className="subc"><input className="bare" value={x.title} aria-label="Abonelik adı" onChange={e => mut(s => { s.subs.find(y => y.id === x.id)!.title = e.target.value })} /><NumIn v={x.amount} on={n => mut(s => { s.subs.find(y => y.id === x.id)!.amount = n })} suffix="₺" aria-label="Tutar" /><NumIn v={x.day} max={31} on={n => mut(s => { s.subs.find(y => y.id === x.id)!.day = Math.round(n) })} suffix=". gün" aria-label="Ayın günü" /><Btn kind="bare" icon={Trash2} label="Sil" onClick={() => act('Abonelik silindi', s => { s.subs = s.subs.filter(y => y.id !== x.id) })} /></div>)}</div>
          <Adder placeholder="Spotify, telefon, kira…" onAdd={title => mut(s => { s.subs.push({ id: uid(), title, amount: 0, day: 1 }) })} /></Card>
      </div></div>
  )
}
