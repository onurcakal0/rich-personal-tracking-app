import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Apple, ChevronLeft, ChevronRight, Plus, Search, Settings2, Trash2, Utensils, Droplet, BarChart3, Copy } from 'lucide-react'
import { useS, mut, act, targets, calcKcal, intake, dayOf, editDay } from '../store'
import { Card, Num, Ring, Bar, Btn, Sheet, Seg, Field, Input, NumIn, Columns, Glass, PlusMinus, spring , Title, SaveBtn } from '../ui'
import { FOODS, GROUPS, MEALS, hit, rank, type Food as F } from '../lib/foods'
import { today, addDays, relDay, lastDays, fmt, dow, DAYS, uid, nf } from '../lib/date'

export function Food() {
  const s = useS(), [d, setD] = useState(today()), [add, setAdd] = useState<string | null>(null), [cfg, setCfg] = useState(false)
  const t = targets(s.profile), x = intake(s.meals, d), left = t.k - x.k, w = dayOf(s, d).water
  const hist = lastDays(14, d).map(k => ({ l: DAYS[dow(k)], v: Math.round(intake(s.meals, k).k), full: fmt(k, { day: 'numeric', month: 'long' }), now: k === d }))
  const copy = (m: string) => { const y = s.meals.filter(z => z.date === addDays(d, -1) && z.meal === m); if (y.length) act(`Dünkü ${m.toLocaleLowerCase('tr')} kopyalandı`, s => { s.meals.push(...y.map(z => ({ ...z, id: uid(), date: d }))) }) }
  return (
    <div className="page">
      <div className="ph"><Title>Beslenme</Title><div className="pm"><Btn icon={ChevronLeft} label="Önceki gün" onClick={() => setD(addDays(d, -1))} /><b className="dlab">{relDay(d)}</b><Btn icon={ChevronRight} label="Sonraki gün" disabled={d >= today()} onClick={() => setD(addDays(d, 1))} /></div><div className="acts"><Btn icon={Settings2} onClick={() => setCfg(true)}>Hedefim</Btn></div></div>
      <div className="bento">
        <Card className="s5 kcal" title="Kalori" icon={Apple} right={t.set ? `hedef ${nf(t.k)}` : <button className="lnk" onClick={() => setCfg(true)}>Hedefini hesapla</button>}>
          <div className="food-b"><Ring pct={x.k / t.k} size={172} w={13}><b className="xl"><Num v={Math.round(Math.abs(left))} /></b><small>{left >= 0 ? 'kcal kaldı' : 'kcal fazla'}</small></Ring>
            <div className="mac">{([['Protein', x.p, t.p], ['Karbonhidrat', x.c, t.c], ['Yağ', x.f, t.f]] as const).map(([l, a, b]) => <div key={l}><span>{l}<em><Num v={Math.round(a)} />/{b} g</em></span><Bar pct={a / b} h={8} /></div>)}</div></div>
          {!t.set && <p className="note">Şimdilik 2.000 kcal varsayılıyor. Boy, kilo ve yaşını gir, sana göre hesaplansın.</p>}
        </Card>
        <Card className="s5" title="Son 14 gün" icon={BarChart3} right="kesik çizgi hedef" i={1}><Columns data={hist} goal={t.k} unit="kcal" h={150} fmtV={n => nf(n)} /></Card>
        <Card className="s2 water" title="Su" icon={Droplet} i={2}><div className="water-v"><Glass pct={w / s.profile.water} /><div className="big"><Num v={w} /><small>/{s.profile.water}</small></div><PlusMinus what="Su" onMinus={() => editDay(d, y => { y.water = Math.max(0, y.water - 1) })} onPlus={() => editDay(d, y => { y.water++ })} /></div></Card>
        {MEALS.map((m, i) => { const l = s.meals.filter(z => z.date === d && z.meal === m), k = l.reduce((a, z) => a + z.k * z.qty, 0); return (
          <Card key={m} className="s6 meal" title={m} icon={Utensils} right={<><b><Num v={Math.round(k)} /></b> kcal</>} i={3 + i}>
            <ul className="rows"><AnimatePresence initial={false} mode="popLayout">{l.map(z => <motion.li layout="position" key={z.id} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}><span className="gr">{z.name}<small>{z.unit}</small></span>
              <div className="qty"><button aria-label="Azalt" onClick={() => mut(s => { const y = s.meals.find(y => y.id === z.id)!; y.qty = Math.max(.5, y.qty - .5) })}>−</button><b>{nf(z.qty, 2)}</b><button aria-label="Artır" onClick={() => mut(s => { s.meals.find(y => y.id === z.id)!.qty += .5 })}>+</button></div>
              <em className="kc">{Math.round(z.k * z.qty)}</em><Btn kind="bare" icon={Trash2} label="Sil" onClick={() => act('Yemek silindi', s => { s.meals = s.meals.filter(y => y.id !== z.id) })} /></motion.li>)}</AnimatePresence></ul>
            <div className="acts"><Btn icon={Plus} onClick={() => setAdd(m)}>Ekle</Btn>{!l.length && s.meals.some(z => z.date === addDays(d, -1) && z.meal === m) && <Btn icon={Copy} onClick={() => copy(m)}>Dünküyü getir</Btn>}</div>
          </Card>) })}
      </div>
      <AddFood meal={add} date={d} onClose={() => setAdd(null)} />
      <Target open={cfg} onClose={() => setCfg(false)} />
    </div>
  )
}

function AddFood({ meal, date, onClose }: { meal: string | null; date: string; onClose: () => void }) {
  const custom = useS(s => s.customFoods), meals = useS(s => s.meals)
  const [q, setQ] = useState(''), [own, setOwn] = useState(false), [g, setG] = useState('')
  const [n, setN] = useState({ n: '', u: '1 porsiyon', k: 0, p: 0, c: 0, f: 0 })
  const freq = useMemo(() => { const m = new Map<string, number>(); meals.forEach(x => m.set(x.name, (m.get(x.name) ?? 0) + 1)); return m }, [meals])
  /* A search looks everywhere; the group only narrows browsing. What is eaten often comes first. */
  const l = useMemo(() => [...custom, ...FOODS].filter(f => q.trim() ? hit(f, q) : !g || (g === 'Benimkiler' ? f.custom : f.g === g)).map(f => ({ f, n: freq.get(f.n) ?? 0, r: rank(f, q) })).sort((a, b) => b.n - a.n || a.r - b.r).map(x => x.f), [custom, q, g, freq])
  const put = (f: F) => { if (meal) act(`${f.n} eklendi`, s => { s.meals.push({ id: uid(), date, meal, name: f.n, unit: f.u, qty: 1, k: f.k, p: f.p, c: f.c, f: f.f }) }) }
  const today = meals.filter(m => m.date === date && m.meal === meal)
  return <Sheet open={!!meal} onClose={() => { onClose(); setOwn(false); setQ(''); setG('') }} title={meal ? `${meal}: yemek ekle` : ''}>
    {own ? <form className="form" onSubmit={e => { e.preventDefault(); const f = { ...n, n: n.n.trim(), custom: true }; if (!f.n) return; mut(s => { s.customFoods.unshift(f) }); put(f); setOwn(false); setQ('') }}>
      <Field label="Adı"><Input value={n.n} onChange={e => setN({ ...n, n: e.target.value })} autoFocus /></Field><div className="two"><Field label="Porsiyon"><Input value={n.u} onChange={e => setN({ ...n, u: e.target.value })} /></Field><Field label="Kalori"><NumIn v={n.k} on={k => setN({ ...n, k })} suffix="kcal" /></Field></div>
      <div className="three"><Field label="Protein"><NumIn v={n.p} on={p => setN({ ...n, p })} suffix="g" /></Field><Field label="Karbonhidrat"><NumIn v={n.c} on={c => setN({ ...n, c })} suffix="g" /></Field><Field label="Yağ"><NumIn v={n.f} on={f => setN({ ...n, f })} suffix="g" /></Field></div>
      <div className="acts"><Btn kind="solid" type="submit" disabled={!n.n.trim()}>Kaydet ve ekle</Btn><Btn onClick={() => setOwn(false)}>Vazgeç</Btn></div></form> : <>
      <div className="srch"><Search size={16} /><input data-first value={q} onChange={e => setQ(e.target.value)} placeholder={`${FOODS.length} yiyecek ve içecekte ara`} aria-label="Yemek ara" onKeyDown={e => { if (e.key === 'Enter' && l[0]) { put(l[0]); setQ('') } }} /></div>
      {!q.trim() && <div className="fgs">{['', ...(custom.length ? ['Benimkiler'] : []), ...GROUPS].map(x => <button type="button" key={x} className={`chip ${x === g ? 'on' : ''}`} aria-pressed={x === g} onClick={() => setG(x)}>{x || 'Hepsi'}</button>)}</div>}
      <ul className="rows pickl" key={g}>{l.slice(0, 100).map(f => { const c = today.filter(x => x.name === f.n).length; return <li key={f.n + (f.custom ? '*' : '')}><button className="gr tx" onClick={() => put(f)}><b>{f.n}</b><small>{f.u}, P {nf(f.p, 1)} K {nf(f.c, 1)} Y {nf(f.f, 1)}</small></button><em>{f.k} kcal</em><AnimatePresence mode="wait"><motion.span key={c} initial={{ scale: .4 }} animate={{ scale: 1 }} transition={spring} className="cnt">{c || <Plus size={16} />}</motion.span></AnimatePresence></li> })}
        {!l.length && <li className="hint">Bulunamadı. Kendin ekleyebilirsin.</li>}</ul>
      <div className="acts"><Btn icon={Plus} onClick={() => { setN({ n: q, u: '1 porsiyon', k: 0, p: 0, c: 0, f: 0 }); setOwn(true) }}>Kendi yemeğim</Btn></div><p className="note">Değerler yaklaşıktır.</p></>}
  </Sheet>
}

const ACT = [{ v: '1.2', l: 'Masa başı' }, { v: '1.375', l: 'Az hareketli' }, { v: '1.55', l: 'Haftada 3-5 spor' }, { v: '1.725', l: 'Çok aktif' }]
export function Target({ open, onClose }: { open: boolean; onClose: () => void }) {
  const p = useS(s => s.profile), k = calcKcal(p), up = (x: Partial<typeof p>) => mut(s => { Object.assign(s.profile, x) }), t = targets(p)
  return <Sheet open={open} onClose={onClose} title="Günlük hedefim"><div className="form">
    <Seg id="sex" value={p.sex} onChange={sex => up({ sex })} items={['Erkek', 'Kadın'] as const} />
    <div className="three"><Field label="Yaş"><NumIn v={p.age} max={110} on={age => up({ age })} /></Field><Field label="Boy"><NumIn v={p.height} max={250} on={height => up({ height })} suffix="cm" /></Field><Field label="Kilo"><NumIn v={p.weight} max={400} on={weight => up({ weight })} suffix="kg" /></Field></div>
    <Field label="Hareket"><Seg id="act" wrap value={String(p.activity)} onChange={v => up({ activity: +v })} items={ACT} /></Field>
    <Field label="Amaç"><Seg id="aim" value={p.aim} onChange={aim => up({ aim })} items={[{ v: 'Ver', l: 'Kilo ver' }, { v: 'Koru', l: 'Koru' }, { v: 'Al', l: 'Kilo al' }]} /></Field>
    <div className="res"><b className="xl"><Num v={t.k} /></b><span>kcal, {t.p} g protein<small>{p.kcal ? 'Elle girdiğin değer' : k ? 'Mifflin-St Jeor formülüyle' : 'Yaş, boy ve kilo bekleniyor'}</small></span></div>
    <div className="two"><Field label="Elle kalori" hint="Boşsa formül kullanılır"><NumIn v={p.kcal} on={kcal => up({ kcal })} suffix="kcal" /></Field><Field label="Elle protein" hint="Boşsa kilo × 1,8 g"><NumIn v={p.protein} on={protein => up({ protein })} suffix="g" /></Field></div>
    <SaveBtn onDone={onClose} /><p className="note">Tahmini değerdir, tıbbi öneri değildir.</p></div></Sheet>
}
