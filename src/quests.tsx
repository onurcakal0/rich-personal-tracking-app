import { useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Plus, Trash2 } from 'lucide-react'
import { useS, mut, act } from './store'
import { questXP } from './lib/xp'
import { IDEAS, SOURCE, readQuest, type Quest } from './lib/quest'
import { fold } from './lib/foods'
import { DAYS, today, uid } from './lib/date'
import { Btn, Field, Input, Num, Seg, Sheet, soft } from './ui'

const blank = { t: '', days: [] as number[], manual: false }
/** Write a mission, see at once how it is counted and what it is worth. */
export function QuestSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useS(), [f, setF] = useState(blank), [id, setId] = useState(''), t = f.t.trim()
  const auto = readQuest({ t, manual: false }), r = readQuest({ t, manual: f.manual }), reset = () => { setF(blank); setId('') }
  const push = (t: string, x = blank) => act('Görev eklendi', s => { s.quests.push({ id: uid(), ...x, t, days: [...x.days], from: today(), log: {} }) })
  const save = () => {
    if (!t) return
    if (id) mut(s => { const q = s.quests.find(q => q.id === id); if (q) { if (q.t !== t || q.manual !== f.manual) q.from = today(); Object.assign(q, { t, days: [...f.days], manual: f.manual }) } })
    else push(t, f)
    reset()
  }
  const edit = (q: Quest) => { setId(q.id); setF({ t: q.t, days: q.days, manual: q.manual }) }
  const ideas = IDEAS.filter(x => !s.quests.some(q => fold(q.t) === fold(x))).slice(0, 8)
  return createPortal(<Sheet open={open} onClose={() => { onClose(); reset() }} title="Görevlerim">
    <form className="form" onSubmit={e => { e.preventDefault(); save() }}>
      <Input data-first className="lg" value={f.t} maxLength={80} onChange={e => setF({ ...f, t: e.target.value })} placeholder="Görevini yaz: 20 sayfa oku" aria-label="Görev" />
      <AnimatePresence initial={false}>{t && <motion.div className="qnew" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={soft}>
        <div className="res"><b className="xl">+<Num v={questXP(s, { t, manual: f.manual })} /></b><span>XP, {r.a}<small>{r.kind ? `Uygulama ${SOURCE[r.kind][0]} okur, kendiliğinden işaretlenir` : 'Bitirince dokunup işaretlersin'}</small></span></div>
        {auto.kind && <Seg id="qm" value={f.manual ? 'el' : 'oto'} onChange={v => setF({ ...f, manual: v === 'el' })} items={[{ v: 'oto', l: 'Kendiliğinden' }, { v: 'el', l: 'Ben işaretlerim' }]} />}
        <Field label={f.days.length ? 'Seçili günlerde' : 'Her gün'}><div className="dayp">{DAYS.map((d, i) => <button type="button" key={d} className={f.days.includes(i) ? 'on' : ''} aria-pressed={f.days.includes(i)} onClick={() => setF({ ...f, days: f.days.includes(i) ? f.days.filter(x => x !== i) : [...f.days, i].sort() })}>{d}</button>)}</div></Field>
        <div className="acts"><Btn kind="solid" type="submit">{id ? 'Kaydet' : 'Ekle'}</Btn>{id && <Btn onClick={reset}>Vazgeç</Btn>}</div>
      </motion.div>}</AnimatePresence>
    </form>
    <ul className="rows"><AnimatePresence initial={false} mode="popLayout">{s.quests.map(q => { const r = readQuest(q); return <motion.li layout="position" key={q.id} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}>
      <button className="gr tx" aria-label={`${q.t}, düzenle`} onClick={() => edit(q)}><b>{q.t}</b><small>{[r.a, q.days.length ? q.days.map(d => DAYS[d]).join(' ') : 'her gün', r.kind ? 'kendiliğinden' : 'elle'].join(', ')}</small></button>
      <b className="xpb">+{questXP(s, q)}</b><Btn kind="bare" icon={Trash2} label={`${q.t}, sil`} onClick={() => { if (id === q.id) reset(); act('Görev silindi', s => { s.quests = s.quests.filter(y => y.id !== q.id) }) }} /></motion.li> })}</AnimatePresence>
      {!s.quests.length && <li className="hint">Henüz görevin yok. Yukarıya yaz ya da aşağıdan seç.</li>}</ul>
    {ideas.length > 0 && <Field label="Fikirler"><div className="chips">{ideas.map(x => <button type="button" key={x} className="chip dash" onClick={() => push(x)}><Plus size={13} />{x}</button>)}</div></Field>}
  </Sheet>, document.body)
}
