import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Plus, Minus, X, SkipForward } from 'lucide-react'
import { useS, mut, act, chime, toast, type State } from '../store'
import type { ProgDay } from '../lib/workout'
import { useTick } from '../App'
import { byName, type Ex } from '../lib/exercises'
import { Figure } from '../figure'
import { ExDetail } from './library'
import { Num, Ring, Check, Btn, NumIn, soft } from '../ui'
import { today, uid, nf } from '../lib/date'

const lastOf = (s: State, ex: string) => { for (const w of s.workouts) { const x = w.sets.filter(y => y.ex === ex); if (x.length) return x } return [] }
export const startSession = (d: ProgDay) => mut(s => {
  s.session = { name: d.name, startedAt: Date.now(), restEnd: 0, ex: d.ex.map(e => { const prev = lastOf(s, e.name); return { ...e, log: Array.from({ length: e.sets }, (_, i) => ({ kg: prev[i]?.kg ?? prev.at(-1)?.kg ?? e.kg, reps: prev[i]?.reps ?? (parseInt(e.reps) || 1), done: false })) } }) }
})
const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`

export function SessionView() {
  const ses = useS(s => s.session), all = useS()
  useTick(500)
  const rang = useRef(0), [info, setInfo] = useState<Ex | null>(null)
  const rest = ses ? Math.max(0, Math.ceil((ses.restEnd - Date.now()) / 1000)) : 0
  useEffect(() => { if (ses?.restEnd && rest === 0 && rang.current !== ses.restEnd) { rang.current = ses.restEnd; if (Date.now() - ses.restEnd < 3000) chime() } }, [rest, ses?.restEnd])
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = '' } }, [])
  if (!ses) return null
  const secs = Math.round((Date.now() - ses.startedAt) / 1000)
  const total = ses.ex.reduce((a, e) => a + e.log.length, 0), done = ses.ex.reduce((a, e) => a + e.log.filter(l => l.done).length, 0)
  const vol = ses.ex.reduce((a, e) => a + e.log.reduce((b, l) => b + (l.done ? l.kg * l.reps : 0), 0), 0)
  const finish = () => {
    const sets = ses.ex.flatMap(e => e.log.filter(l => l.done).map(l => ({ ex: e.name, kg: l.kg, reps: l.reps })))
    if (!sets.length) return toast('Önce en az bir seti işaretle.')
    act(`${ses.name} kaydedildi`, s => {
      s.workouts.unshift({ id: uid(), date: today(), name: ses.name, secs, sets }); s.session = null
    })
  }
  return (
    <motion.div className="session" role="dialog" aria-label={`${ses.name} antrenmanı`} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={soft}>
      <header>
        <div><h1>{ses.name}</h1><p>{mmss(secs)} geçti, {nf(vol)} kg hacim</p></div>
        <Ring pct={total ? done / total : 0} size={74} w={7}><b className="mid">{done}/{total}</b></Ring>
        <Btn icon={X} label="Antrenmanı iptal et" onClick={() => act('Antrenman iptal edildi', s => { s.session = null })} />
      </header>
      <div className="ses-l">
        {ses.ex.map((e, ei) => { const prev = lastOf(all, e.name), full = e.log.length > 0 && e.log.every(l => l.done); return (
          <motion.section layout="position" key={e.id} className={`sx ${full ? 'full' : ''}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: .12 + ei * .05 }}>
            <div className="sx-h">{byName.has(e.name) && <button className="exth" onClick={() => setInfo(byName.get(e.name)!)} aria-label={`${e.name} nasıl yapılır`}><Figure x={byName.get(e.name)!} size={74} /></button>}<div className="gr"><h2>{e.name}</h2><p>{e.muscle}, {e.sets} × {e.reps}{prev.length > 0 && `. Son: ${prev.map(p => p.kg ? `${nf(p.kg, 1)}×${p.reps}` : p.reps).slice(0, 4).join(', ')}`}</p></div>
              <div className="pm"><Btn icon={Minus} label="Set çıkar" onClick={() => mut(s => { s.session!.ex[ei].log.pop() })} disabled={e.log.length < 2} /><Btn icon={Plus} label="Set ekle" onClick={() => mut(s => { const l = s.session!.ex[ei].log; l.push({ ...l.at(-1)!, done: false }) })} /></div></div>
            {e.log.map((l, i) => <div key={i} className={`set ${l.done ? 'on' : ''}`}><span>{i + 1}</span>
              <NumIn v={l.kg} on={n => mut(s => { s.session!.ex[ei].log[i].kg = n })} suffix="kg" aria-label={`${e.name} ${i + 1}. set kilo`} />
              <NumIn v={l.reps} on={n => mut(s => { s.session!.ex[ei].log[i].reps = n })} suffix={/sn|dk/.test(e.reps) ? e.reps.replace(/[\d\s-]/g, '') : 'tekrar'} aria-label={`${e.name} ${i + 1}. set tekrar`} />
              <Check size={34} on={l.done} label={`${i + 1}. set bitti`} onClick={() => mut(s => { const x = s.session!; x.ex[ei].log[i].done = !l.done; if (!l.done) x.restEnd = Date.now() + e.rest * 1000 })} /></div>)}
          </motion.section>) })}
        <Btn kind="solid" className="wide" onClick={finish}>Antrenmanı bitir</Btn>
      </div>
      <ExDetail x={info} go={setInfo} onClose={() => setInfo(null)} />
      <AnimatePresence>{rest > 0 && <motion.div className="rest" initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }} transition={soft}><span>Dinlen</span><b><Num v={mmss(rest)} /></b><Btn onClick={() => mut(s => { s.session!.restEnd += 15000 })}>+15 sn</Btn><Btn icon={SkipForward} label="Dinlenmeyi atla" onClick={() => mut(s => { s.session!.restEnd = 0 })} /></motion.div>}</AnimatePresence>
    </motion.div>
  )
}
