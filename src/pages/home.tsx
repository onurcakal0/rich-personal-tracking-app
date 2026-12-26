import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Sparkles, ListChecks, Droplet, Moon, Timer, Repeat, Apple, Dumbbell, HeartPulse, Flame, PenLine, BookMarked, GraduationCap, Target, Star, Trophy, Pill, Mail, Music2, Image as ImageIcon, Quote, Plus, Minus, Maximize2, LayoutGrid, Check, Crown, Wind, GitCommitHorizontal, FolderGit2, type LucideIcon } from 'lucide-react'
import { useS, mut, act, toast, type HomeCard } from '../store'
import { Btn, Grow, Sheet, queue, spring, soft, useLit } from '../ui'
import { uid } from '../lib/date'
import { box, useLanes } from '../lanes'
import { useNarrow } from './week'
import { addPhoto, usePhoto } from '../photo'
import { Hero, Dump, Top3, Plan, Water, Sleep, Focus, Habits, FoodCard, SportCard, CheckIn, Challenges, Supps, Streaks, OneLine, Reading, Exams, Goals } from './today'
import { MailCard } from './mail'
import { MusicCard } from './music'
import { Breath } from './calm'
import { GitCard, Green, ProjectsCard } from './projects'
import { LevelCard, QuestsCard, ChainCard } from './level'

type P = { c: HomeCard; edit: boolean }
/** s: grid columns out of 12 for small, medium, large. */
const T: Record<string, { l: string; d: string; i: LucideIcon; c: ComponentType<P>; s: [number, number, number]; def?: 0 | 1 | 2; many?: boolean; g: string }> = {
  level: { l: 'Seviye', d: 'Unvanın ve sıradaki', i: Crown, c: LevelCard, s: [4, 5, 6], g: 'Oyun' },
  quests: { l: 'Günün görevleri', d: 'Tamamla, XP topla', i: Sparkles, c: () => <QuestsCard />, s: [4, 5, 6], g: 'Oyun' },
  chain: { l: 'Zinciri kırma', d: 'Son beş haftanın halkaları', i: Flame, c: () => <ChainCard />, s: [4, 5, 6], def: 1, g: 'Oyun' },
  git: { l: 'Commit şehrim', d: 'Her pencere bir commit', i: GitCommitHorizontal, c: GitCard, s: [4, 6, 12], def: 1, g: 'Projeler' },
  green: { l: '2027, her gün yeşil', d: '365 kare, GitHub’ın saydığı', i: Target, c: () => <Green />, s: [6, 9, 12], g: 'Projeler' },
  projects: { l: 'Projelerim', d: 'Açık işler ve sıradaki', i: FolderGit2, c: ProjectsCard, s: [4, 5, 6], g: 'Projeler' },
  photo: { l: 'Fotoğraf', d: 'Kartların arasına istediğin kare', i: ImageIcon, c: Photo, s: [3, 4, 6], def: 1, many: true, g: 'Kişisel' },
  quote: { l: 'Özlü söz', d: 'Gözünün önünde dursun', i: Quote, c: QuoteCard, s: [3, 5, 12], def: 1, many: true, g: 'Kişisel' },
  music: { l: 'Müzik', d: 'Çalan şarkı ve sıradaki söz', i: Music2, c: MusicCard, s: [3, 4, 6], def: 1, g: 'Kişisel' },
  mail: { l: 'Önemli mailler', d: 'Gelen kutundan ayıklananlar', i: Mail, c: MailCard, s: [4, 5, 6], g: 'Kişisel' },
  line: { l: 'Günden bir satır', d: 'Tek cümlelik günlük', i: PenLine, c: OneLine, s: [3, 4, 6], def: 1, g: 'Kişisel' },
  plan: { l: 'Bugün', d: 'Günün planı ve görevleri', i: ListChecks, c: Plan, s: [4, 5, 6], g: 'Plan' },
  dump: { l: 'Kafanı boşalt', d: 'Yaz, kendisi yerleştirsin', i: Sparkles, c: Dump, s: [4, 5, 6], def: 1, g: 'Plan' },
  top: { l: 'İlk 3', d: 'Günün üç işi', i: Star, c: Top3, s: [3, 4, 6], g: 'Plan' },
  focus: { l: 'Odak', d: 'Geri sayım', i: Timer, c: Focus, s: [3, 4, 6], g: 'Plan' },
  exams: { l: 'Sınavlar', d: 'Kalan gün ve gereken not', i: GraduationCap, c: Exams, s: [4, 5, 6], g: 'Plan' },
  goals: { l: '2027', d: 'Hedeflerin ne kadar yol aldı', i: Target, c: Goals, s: [4, 5, 6], g: 'Plan' },
  habits: { l: 'Alışkanlıklar', d: 'Haftanın yedi noktası', i: Repeat, c: Habits, s: [4, 5, 6], g: 'Alışkanlık' },
  chal: { l: 'Meydan okuma', d: '7 ile 30 gün arası', i: Trophy, c: Challenges, s: [4, 5, 6], def: 1, g: 'Alışkanlık' },
  streaks: { l: 'Uzak dur', d: 'Kaç gündür yapmadın', i: Flame, c: Streaks, s: [4, 5, 6], g: 'Alışkanlık' },
  read: { l: 'Okuma', d: 'Günlük sayfa', i: BookMarked, c: Reading, s: [3, 4, 6], g: 'Alışkanlık' },
  water: { l: 'Su', d: 'Dolan bardak', i: Droplet, c: Water, s: [2, 3, 4], def: 1, g: 'Beden' },
  sleep: { l: 'Uyku', d: 'Sürüklenen kadran', i: Moon, c: Sleep, s: [3, 4, 5], g: 'Beden' },
  breath: { l: 'Nefes', d: 'Açılıp kapanan çiçek', i: Wind, c: Breath, s: [3, 4, 5], g: 'Beden' },
  food: { l: 'Beslenme', d: 'Kalan kalori ve makrolar', i: Apple, c: FoodCard, s: [4, 5, 6], g: 'Beden' },
  sport: { l: 'Spor', d: 'Bugünün antrenmanı', i: Dumbbell, c: SportCard, s: [4, 5, 6], g: 'Beden' },
  check: { l: 'Nasılsın', d: 'Ruh hali ve enerji', i: HeartPulse, c: CheckIn, s: [4, 5, 6], g: 'Beden' },
  supps: { l: 'Takviyeler', d: 'Tek dokunuşla işaretle', i: Pill, c: Supps, s: [3, 4, 6], def: 1, g: 'Beden' },
}
const TALL = new Set(['plan'])

export function Home() {
  const cards = useS(s => s.home), [edit, setEdit] = useState(false), [gal, setGal] = useState(false), [drag, setDrag] = useState<string | null>(null)
  const hold = useRef(0), clone = useRef<HTMLElement | null>(null)
  const grid = useRef<HTMLDivElement>(null), wide = !useNarrow(720) && cards.length > 0, shown = cards.filter(h => T[h.type])
  const span = (type: string, size: number, n: number) => Math.min(n, T[type].s[size] >= 12 ? n : T[type].s[size] >= 6 ? 2 : 1)
  const lanes = useLanes(grid, wide, n => [...shown.map(h => ({ id: h.id, w: span(h.type, h.size, n) })), ...(edit ? [{ id: '+', w: 1 }] : [])]), [calm, setCalm] = useState(true)
  useEffect(() => { const t = setTimeout(() => setCalm(false), 700); return () => clearTimeout(t) }, [])
  useLayoutEffect(queue, [cards, lanes])
  /* With lanes some sizes look the same, so the button goes on to the next one that differs. */
  const resize = (h: HomeCard) => { const n = lanes?.n; let k = (h.size + 1) % 3; if (n) while (k !== h.size && span(h.type, k, n) === span(h.type, h.size, n)) k = (k + 1) % 3; mut(s => { s.home.find(x => x.id === h.id)!.size = k as 0 | 1 | 2 }) }
  const named = (h: HomeCard) => { if (!lanes) return ['Küçük', 'Orta', 'Büyük'][h.size]; const w = span(h.type, h.size, lanes.n); return w === lanes.n ? 'Tam' : w > 1 ? 'Geniş' : 'Dar' }
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && setEdit(false); addEventListener('keydown', k); return () => { removeEventListener('keydown', k); clone.current?.remove() } }, [])

  /* The real card stays as a dimmed gap and reflows; a copy follows the finger. */
  const grab = (id: string, e: React.PointerEvent<HTMLElement>) => {
    if (!edit || e.button || (e.target as HTMLElement).closest('.eb')) return
    e.preventDefault()
    const el = e.currentTarget, r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, c = el.cloneNode(true) as HTMLElement
    Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', zIndex: '80', pointerEvents: 'none', transform: 'scale(1.04)', margin: '0' }); c.classList.add('lift')
    document.body.appendChild(c); clone.current = c; setDrag(id)
    let last = '', x = e.clientX, y = e.clientY, raf = 0
    const tick = () => { const m = 90, v = y < m ? y - m : y > innerHeight - m ? y - innerHeight + m : 0; if (v) scrollBy(0, v * .16); raf = requestAnimationFrame(tick) }
    const mv = (p: PointerEvent) => {
      x = p.clientX; y = p.clientY; c.style.left = x - dx + 'px'; c.style.top = y - dy + 'px'
      const over = document.elementsFromPoint(x, y).map(n => n.closest<HTMLElement>('[data-card]')).find(n => n && n !== c && !c.contains(n))?.dataset.card
      if (!over || over === id) { last = over ?? ''; return }
      if (over === last) return
      last = over; mut(s => { const i = s.home.findIndex(h => h.id === id), j = s.home.findIndex(h => h.id === over); if (i >= 0 && j >= 0) { const [k] = s.home.splice(i, 1); s.home.splice(j, 0, k) } })
    }
    const up = () => { cancelAnimationFrame(raf); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); c.remove(); clone.current = null; setDrag(null) }
    raf = requestAnimationFrame(tick)
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up)
  }
  /* Long press on an empty part of a card starts editing, like a phone home screen. */
  const press = (e: React.PointerEvent) => { if (edit || (e.target as HTMLElement).closest('button,input,textarea,a,label,svg.dial,.dial,.slide,select')) return; const x = e.clientX, y = e.clientY; hold.current = window.setTimeout(() => setEdit(true), 600); const off = (p?: Event) => { if (p instanceof PointerEvent && p.type === 'pointermove' && Math.hypot(p.clientX - x, p.clientY - y) < 8) return; clearTimeout(hold.current); ['pointerup', 'pointermove', 'pointercancel', 'scroll'].forEach(t => removeEventListener(t, off)) }; ['pointerup', 'pointermove', 'pointercancel', 'scroll'].forEach(t => addEventListener(t, off)) }
  const move = (id: string, n: number) => mut(s => { const i = s.home.findIndex(h => h.id === id), j = i + n; if (j < 0 || j >= s.home.length) return; const [k] = s.home.splice(i, 1); s.home.splice(j, 0, k) })

  return <>
    <Hero />
    <div ref={grid} className={`bento home ${edit ? 'editing' : ''} ${wide ? 'lanes' : ''}`} style={lanes ? { height: lanes.H } : undefined} onPointerDown={press}>
      <AnimatePresence initial={false} mode="popLayout">
        {shown.map(h => { const t = T[h.type], C = t.c; return (
          <motion.div layout={wide ? calm ? false : edit ? true : 'position' : true} key={h.id} data-card={h.id} data-lane={h.id} style={lanes ? box(lanes, h.id) : undefined} className={`slot s${wide ? 4 : t.s[h.size]} ${TALL.has(h.type) || (h.type === 'photo' && h.size === 2) ? 'tall2' : ''} ${drag === h.id ? 'gone' : ''}`}
            initial={{ opacity: 0, scale: .7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .6, transition: { duration: .18 } }} transition={{ ...soft, layout: spring }} onLayoutAnimationComplete={queue}
            onPointerDown={e => grab(h.id, e)} tabIndex={edit ? 0 : undefined} aria-label={edit ? `${t.l} kartı, ok tuşlarıyla taşı` : undefined}
            onKeyDown={e => { if (!edit || e.target !== e.currentTarget) return; const n = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (n) { e.preventDefault(); move(h.id, n) } }}>
            <div className="wig" inert={edit && h.type !== 'photo' && h.type !== 'quote'}><C c={h} edit={edit} /></div>
            <AnimatePresence>{edit && <><motion.button className="eb del" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring} aria-label={`${t.l} kartını kaldır`} onClick={() => act(`${t.l} kaldırıldı`, s => { s.home = s.home.filter(x => x.id !== h.id) })}><Minus size={16} strokeWidth={3} /></motion.button>
              <motion.button className="eb siz" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring} aria-label={`${t.l} boyutunu değiştir`} onClick={() => resize(h)}><Maximize2 size={14} strokeWidth={2.6} />{named(h)}</motion.button></>}</AnimatePresence>
          </motion.div>) })}
      </AnimatePresence>
      {(edit || !cards.length) && <motion.button layout data-lane="+" style={lanes ? box(lanes, '+') : undefined} className={`addtile ${cards.length ? 's3' : 's12'}`} onClick={() => setGal(true)} initial={{ opacity: 0 }} animate={{ opacity: 1 }}><span><Plus size={26} /></span><b>{cards.length ? 'Kart ekle' : 'Ana sayfanı kur'}</b>{!cards.length && <p>Görmek istediğin kartları seç. Araya fotoğraf koy, bir söz yaz, sırasını sürükleyerek değiştir.</p>}</motion.button>}
      {!edit && !cards.length && <Btn className="start" icon={Sparkles} onClick={() => act('Önerilen kartlar eklendi', s => { s.home = ['level', 'git', 'quests', 'plan', 'projects', 'habits', 'water', 'sleep', 'music', 'sport'].map(type => ({ id: uid(), type, size: T[type].def ?? 0 })) })}>Önerilen kartlarla başla</Btn>}
    </div>
    {cards.length > 0 && <div className="home-b"><AnimatePresence mode="wait" initial={false}>{edit ? <motion.div key="e" className="acts" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><Btn icon={Plus} onClick={() => setGal(true)}>Kart ekle</Btn><Btn kind="solid" icon={Check} onClick={() => setEdit(false)}>Bitti</Btn></motion.div> : <motion.div key="v" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Btn icon={LayoutGrid} onClick={() => setEdit(true)}>Kartları düzenle</Btn></motion.div>}</AnimatePresence></div>}
    <Gallery open={gal} onClose={() => setGal(false)} />
  </>
}

function Gallery({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cards = useS(s => s.home), file = useRef<HTMLInputElement>(null)
  const add = (type: string, x: Partial<HomeCard> = {}) => mut(s => { s.home.push({ id: uid(), type, size: T[type].def ?? 0, ...x }) })
  const pics = async (fs: FileList | null) => { for (const f of Array.from(fs ?? [])) try { add('photo', { photo: await addPhoto(f) }) } catch (e) { toast((e as Error).message) } if (file.current) file.current.value = '' }
  let n = 0
  return <Sheet open={open} onClose={onClose} title="Kart ekle" wide>
    <input ref={file} type="file" accept="image/*" multiple hidden onChange={e => pics(e.target.files)} />
    {['Oyun', 'Projeler', 'Kişisel', 'Plan', 'Alışkanlık', 'Beden'].map(g => <section key={g} className="gal"><h3>{g}</h3><div>{Object.entries(T).filter(([, t]) => t.g === g).map(([k, t]) => { const have = cards.filter(c => c.type === k).length, on = have > 0 && !t.many; n++
      return <motion.button key={k} className={on ? 'on' : ''} aria-pressed={on} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: n * .018 }} whileTap={{ scale: .95 }} onClick={() => k === 'photo' ? file.current?.click() : on ? mut(s => { s.home = s.home.filter(c => c.type !== k) }) : add(k)}>
        <span className="tile"><t.i size={17} /></span><span className="gr"><b>{t.l}</b><small>{t.d}</small></span><AnimatePresence mode="wait" initial={false}><motion.i key={String(on) + have} initial={{ scale: .3 }} animate={{ scale: 1 }} transition={spring}>{on ? <Check size={15} strokeWidth={3} /> : have ? have : <Plus size={16} />}</motion.i></AnimatePresence></motion.button> })}</div></section>)}
    <div className="acts"><Btn kind="solid" onClick={onClose}>Bitti</Btn></div>
  </Sheet>
}

const edC = (id: string, fn: (c: HomeCard) => void) => mut(s => { const c = s.home.find(x => x.id === id); if (c) fn(c) })
function Photo({ c, edit }: P) {
  const url = usePhoto(c.photo), file = useRef<HTMLInputElement>(null)
  const swap = async (f?: File) => { if (f) try { const id = await addPhoto(f); edC(c.id, x => { x.photo = id }) } catch (e) { toast((e as Error).message) } }
  return <div className="card photo"><AnimatePresence>{url && <motion.img key={url} src={url} alt={c.text || 'Fotoğraf'} draggable={false} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .6 }} />}</AnimatePresence>
    {edit && <Btn className="eb swap" icon={ImageIcon} onClick={() => file.current?.click()}>Değiştir</Btn>}<input ref={file} type="file" accept="image/*" hidden onChange={e => swap(e.target.files?.[0])} />
    {(edit || c.text) && <input className="eb cap2" value={c.text ?? ''} placeholder="Altına bir not yaz" aria-label="Fotoğraf notu" readOnly={!edit} tabIndex={edit ? 0 : -1} onChange={e => edC(c.id, x => { x.text = e.target.value })} />}</div>
}
function QuoteCard({ c }: P) {
  const ref = useLit()
  return <section ref={ref} className={`card qcard q${c.size}`}><Quote size={22} /><Grow className="bare eb" value={c.text ?? ''} placeholder="Buraya kendi sözünü yaz" key={c.size} aria-label="Özlü söz" spellCheck={false} onChange={e => edC(c.id, x => { x.text = e.target.value })} /><input className="bare eb" value={c.by ?? ''} placeholder="Kimden" aria-label="Sözün sahibi" onChange={e => edC(c.id, x => { x.by = e.target.value })} /></section>
}
