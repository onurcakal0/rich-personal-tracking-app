import { useEffect, useRef, useState } from 'react'
import { motion, Reorder } from 'motion/react'
import { Wind, ImagePlus, X, Images } from 'lucide-react'
import { useS, mut, act, editDay, dayOf, toast, chime } from '../store'
import { Card, Btn, spring } from '../ui'
import { today, uid } from '../lib/date'
import { addPhoto, usePhoto } from '../photo'

const STEP = [['Al', 4], ['Tut', 4], ['Ver', 6]] as const
/** A flower that opens on the in-breath: 4 in, 4 hold, 6 out. */
export function Breath() {
  const [mins, setMins] = useState(1), [on, setOn] = useState(false), [i, setI] = useState(0), [left, setLeft] = useState(0), end = useRef(0), total = dayOf(useS(), today()).breath ?? 0
  useEffect(() => {
    if (!on) return
    let k = 0; setI(0); let t: ReturnType<typeof setTimeout>
    const next = () => { t = setTimeout(() => { if (Date.now() >= end.current - 400) { setOn(false); chime(); editDay(today(), d => { d.breath = (d.breath ?? 0) + mins }); return } k = (k + 1) % 3; setI(k); next() }, STEP[k][1] * 1000) }
    next(); const c = setInterval(() => setLeft(Math.max(0, Math.round((end.current - Date.now()) / 1000))), 250)
    return () => { clearTimeout(t); clearInterval(c) }
  }, [on])
  const start = () => { end.current = Date.now() + mins * 60000; setLeft(mins * 60); setOn(true) }, s = !on ? .62 : i === 2 ? .55 : 1
  return <Card className="breath" title="Nefes" icon={Wind} right={on ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : total ? `bugün ${total} dk` : '4-4-6'}>
    <button className="bloom" onClick={() => on ? setOn(false) : start()} aria-label={on ? 'Durdur' : 'Nefes egzersizini başlat'}>{Array.from({ length: 8 }, (_, k) => <motion.i key={k} animate={{ scale: s, rotate: k * 45 + (s === 1 ? 24 : 0), x: Math.cos(k * Math.PI / 4) * (s === 1 ? 30 : 13), y: Math.sin(k * Math.PI / 4) * (s === 1 ? 30 : 13), opacity: s === 1 ? .5 : .3 }} transition={{ duration: on ? STEP[i][1] * (i === 1 ? .2 : .96) : .9, ease: 'easeInOut' }} />)}<motion.b key={on ? i : 'x'} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{on ? STEP[i][0] : 'Başla'}</motion.b></button>
    <div className="mini">{[1, 3, 5, 10].map(m => <button key={m} disabled={on} className={m === mins ? 'on' : ''} onClick={() => setMins(m)}>{m} dk</button>)}</div></Card>
}

export function VisionBoard({ i }: { i?: number }) {
  const v = useS(s => s.vision), file = useRef<HTMLInputElement>(null)
  const add = async (fs: FileList | null) => { for (const f of Array.from(fs ?? [])) try { const photo = await addPhoto(f); mut(s => { s.vision.push({ id: uid(), photo, text: '' }) }) } catch (e) { toast((e as Error).message) } if (file.current) file.current.value = '' }
  return <Card className="s12 vis" title="Kurduğun hayat" icon={Images} right={<button className="lnk" onClick={() => file.current?.click()}>Fotoğraf as</button>} i={i}><input ref={file} type="file" accept="image/*" multiple hidden onChange={e => add(e.target.files)} />
    <Reorder.Group axis="x" values={v} onReorder={n => mut(s => { s.vision = n })} className="pols">{v.map((p, k) => <Reorder.Item key={p.id} value={p} className="pol" initial={{ opacity: 0, y: -60, rotate: 14 }} animate={{ opacity: 1, y: 0, rotate: [-2.6, 1.8, -1.2, 2.6][k % 4] }} transition={{ ...spring, delay: k * .06 }} whileHover={{ rotate: 0, scale: 1.05, zIndex: 3 }} whileDrag={{ scale: 1.08, zIndex: 5 }}><Pic id={p.photo} /><input value={p.text} placeholder="Neresi, ne, kim?" aria-label="Fotoğraf yazısı" onPointerDown={e => e.stopPropagation()} onChange={e => mut(s => { s.vision.find(x => x.id === p.id)!.text = e.target.value })} /><Btn kind="bare" icon={X} label="Panodan kaldır" className="hov" onClick={() => act('Fotoğraf kaldırıldı', s => { s.vision = s.vision.filter(x => x.id !== p.id) })} /></Reorder.Item>)}
      <button className="pol add" onClick={() => file.current?.click()}><ImagePlus size={26} /><span>{v.length ? 'Bir kare daha' : '2027’de görmek istediğin ilk kare'}</span></button></Reorder.Group></Card>
}
const Pic = ({ id }: { id: string }) => { const u = usePhoto(id); return <div className="pol-i">{u && <img src={u} alt="" draggable={false} />}</div> }
