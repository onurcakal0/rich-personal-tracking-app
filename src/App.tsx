import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { AnimatePresence, MotionConfig, motion, useSpring, useTransform } from 'motion/react'
import { Sun, CalendarDays, Dumbbell, Apple, GraduationCap, Target, BookOpen, FileText, Wallet, User, Search, Timer, Mail, Music2, Crown, Check, LayoutGrid, FolderGit2, type LucideIcon } from 'lucide-react'
import { useS, toast, photoIds, useToast, dropToast, timerLeft, timerFinish } from './store'
import { Intro, Logo } from './intro'
import { travel, spring } from './ui'
import { Game, LevelChip } from './game'
import { LevelPage } from './pages/level'
import { Projects } from './pages/projects'
import { Menu } from './menu'
import { LOOKS, LookSheet, paint } from './look'
import { useNarrow } from './pages/week'
import { Palette } from './palette'
import { SessionView } from './pages/session'
import { Home } from './pages/home'
import { MailPage } from './pages/mail'
import { MusicPage, MusicChip } from './pages/music'
import { sendIfDue } from './weekly'
import { ask, isMac, isNative, platform } from './bridge'
import './sync'
import { Week } from './pages/week'
import { Sport } from './pages/sport'
import { Food } from './pages/food'
import { Courses } from './pages/courses'
import { Year } from './pages/year'
import { Diary } from './pages/diary'
import { Notes } from './pages/notes'
import { Budget } from './pages/budget'
import { Me } from './pages/me'

export type View = 'today' | 'week' | 'sport' | 'food' | 'courses' | 'year' | 'diary' | 'notes' | 'money' | 'mail' | 'music' | 'level' | 'projects' | 'me'
export const VIEWS: { id: View; l: string; i: LucideIcon; c: ComponentType }[] = [
  { id: 'today', l: 'Bugün', i: Sun, c: Home }, { id: 'week', l: 'Hafta', i: CalendarDays, c: Week }, { id: 'sport', l: 'Spor', i: Dumbbell, c: Sport },
  { id: 'food', l: 'Beslenme', i: Apple, c: Food }, { id: 'courses', l: 'Dersler', i: GraduationCap, c: Courses }, { id: 'year', l: '2027', i: Target, c: Year },
  { id: 'projects', l: 'Projeler', i: FolderGit2, c: Projects }, { id: 'diary', l: 'Günlük', i: BookOpen, c: Diary }, { id: 'notes', l: 'Notlar', i: FileText, c: Notes }, { id: 'money', l: 'Bütçe', i: Wallet, c: Budget }, { id: 'mail', l: 'Posta', i: Mail, c: MailPage }, { id: 'music', l: 'Müzik', i: Music2, c: MusicPage }, { id: 'level', l: 'Seviye', i: Crown, c: LevelPage }, { id: 'me', l: 'Ben', i: User, c: Me },
]
/** Always in the phone's tab bar; the fourth place shows the last other section. */
const MAIN: View[] = ['today', 'week', 'sport']
const fromHash = () => (VIEWS.find(v => v.id === location.hash.slice(1))?.id ?? 'today') as View
export const go = (v: View) => { location.hash = v }

/** Re-renders on an interval; used by clocks and timers. */
export const useTick = (ms: number) => { const [, s] = useState(0); useEffect(() => { const t = setInterval(() => s(n => n + 1), ms); return () => clearInterval(t) }, [ms]) }

function Clock() {
  useTick(5000)
  const d = new Date()
  return <div className="clock"><b>{d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</b><span>{d.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' })}</span></div>
}
function TimerChip() {
  const timer = useS(s => s.timer)
  useTick(500)
  const left = timerLeft(timer)
  useEffect(() => { if (timer.run && left <= 0) timerFinish() }, [timer.run, left])
  return <AnimatePresence>{timer.run && <motion.button className="chip-timer" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .8 }} onClick={() => go('today')} aria-label="Odak sayacına git"><Timer size={14} />{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</motion.button>}</AnimatePresence>
}

export function App() {
  const ui = useS(s => s.ui)
  const session = useS(s => !!s.session)
  const [view, setView] = useState<View>(fromHash)
  const [intro, setIntro] = useState<'play' | 'leave' | 'done'>(ui.intro ? 'play' : 'done')
  const [pal, setPal] = useState(false)
  const [mini, setMini] = useState(false)
  const phone = useNarrow(720), [menu, setMenu] = useState(false), [look2, setLook2] = useState(false), [other, setOther] = useState<View>('projects')
  const slot = MAIN.includes(view) ? other : view
  useEffect(() => { setOther(slot) }, [slot])
  useTick(60000)
  const look = LOOKS.find(l => l.id === ui.look) ?? LOOKS.find(l => l.id === 'erguvan')!

  useEffect(() => {
    const h = () => { const n = fromHash(); setView(v => { const i = VIEWS.findIndex(x => x.id === v), j = VIEWS.findIndex(x => x.id === n); if (i !== j) travel.dir = j > i ? 1 : -1; return n }); scrollTo(0, 0) }
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPal(p => !p) }
      if ((e.metaKey || e.ctrlKey) && /^\d$/.test(e.key)) { e.preventDefault(); go(VIEWS[(+e.key + 9) % 10].id) }
    }
    const replay = () => setIntro('play')
    addEventListener('hashchange', h); addEventListener('keydown', k); addEventListener('rich-intro', replay)
    return () => { removeEventListener('hashchange', h); removeEventListener('keydown', k); removeEventListener('rich-intro', replay) }
  }, [])
  useEffect(() => {
    const r = document.documentElement
    r.dataset.view = view; paint(look.id, ui.glow)
    if (platform === 'ios') window.webkit!.messageHandlers!.rich.postMessage({ type: 'theme', light: !!look.light })
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', look.bg)
  }, [look, ui.glow, view])
  useEffect(() => { const b = document.querySelector<HTMLElement>('nav [aria-current]'), n = b?.parentElement; if (b && n) n.scrollTo({ left: b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }) }, [view])
  useEffect(() => { if (platform === 'ios') document.querySelector('meta[name=viewport]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover') }, [])

  useEffect(() => {
    if (!isNative) return
    const s = useS.getState()
    const go = () => sendIfDue().then(r => r === 'sent' && toast('Haftalık özetin mail kutunda'), e => toast(`Haftalık mail gitmedi: ${e.message}`))
    if (isMac && s.weekly.on) ask('weekly', { on: true }).catch(() => {})
    if (s.home.length) ask('photoSweep', { keep: photoIds(s) }).catch(() => {})
    const a = setTimeout(go, 20000), b = setInterval(go, 3600000)
    return () => { clearTimeout(a); clearInterval(b) }
  }, [])
  useEffect(() => {
    if (platform !== 'ios') return
    const f = (e: Event) => (e.target as Element).closest?.('.check,.btn,.nav button,.pills button,.playb,.dayp button,.seg button') && window.webkit!.messageHandlers!.rich.postMessage({ type: 'haptic' })
    addEventListener('click', f, true); return () => removeEventListener('click', f, true)
  }, [])
  const V = VIEWS.find(v => v.id === view)!.c
  return (
    <MotionConfig reducedMotion="user">
      <div className="top">
        <button className="brand" onClick={() => go('today')} onPointerEnter={() => setMini(true)} onPointerLeave={() => setMini(false)} data-roll={mini || undefined} aria-label="Rich, ana sayfa"><Logo /></button>
        <nav className="nav" aria-label="Bölümler"><Blob view={view} />
          {(phone ? [...MAIN, slot].map(id => VIEWS.find(v => v.id === id)!) : VIEWS).map(v => (
            <button key={phone && !MAIN.includes(v.id) ? 'other' : v.id} onClick={() => go(v.id)} aria-current={v.id === view ? 'page' : undefined} aria-label={v.l} title={v.l}>
              <v.i size={phone ? 21 : 16} /><span>{v.l}</span>
            </button>
          ))}
          <button id="menub" onClick={() => setMenu(true)} aria-label="Bütün bölümler" title="Bütün bölümler"><LayoutGrid size={phone ? 21 : 16} /><span>Menü</span></button>
        </nav>
        <div className="top-r"><LevelChip /><MusicChip /><TimerChip />{!phone && <Clock />}<button className="find" onClick={() => setPal(true)} aria-label="Ara veya ekle (⌘K)" title="Ara veya ekle (⌘K)"><Search size={17} /></button></div>
      </div>
      <main id="view">
        <AnimatePresence mode="wait">
          {intro !== 'play' && <motion.div key={view} custom={view} exit={{ opacity: 0, x: travel.dir * -46, scale: .97 }} transition={{ duration: .17, ease: [.5, 0, 1, .6] }}><V /></motion.div>}
        </AnimatePresence>
      </main>
      <Menu open={menu} onClose={() => setMenu(false)} view={view} onSearch={() => { setMenu(false); setPal(true) }} onLook={() => { setMenu(false); setLook2(true) }} />
      <LookSheet open={look2} onClose={() => setLook2(false)} />
      <Palette open={pal} onClose={() => setPal(false)} />
      <AnimatePresence>{session && intro !== 'play' && <SessionView />}</AnimatePresence>
      <Toasts /><Saved />
      <Game ready={intro === 'done'} />
      {intro !== 'done' && <Intro onLeave={() => setIntro('leave')} onDone={() => setIntro('done')} />}
    </MotionConfig>
  )
}

/** The pill stretches like a drop: the leading edge leaves first, the trailing edge catches up. */
function Blob({ view }: { view: View }) {
  const ref = useRef<HTMLSpanElement>(null), a = useSpring(0, { stiffness: 420, damping: 34 }), b = useSpring(0, { stiffness: 150, damping: 21 }), first = useRef(true)
  const left = useTransform([a, b], ([x, y]: number[]) => travel.dir >= 0 ? y : x), right = useTransform([a, b], ([x, y]: number[]) => travel.dir >= 0 ? x : y)
  const narrow = useNarrow(720), [w, setW] = useState(0), width = useTransform([left, right], ([l, r]: number[]) => Math.max(20, r - l + w))
  useLayoutEffect(() => {
    const nav = ref.current!.parentElement!, put = (jump: boolean) => { const el = nav.querySelector<HTMLElement>('[aria-current]'); if (!el) return; setW(el.offsetWidth); if (jump) { a.jump(el.offsetLeft); b.jump(el.offsetLeft) } else { a.set(el.offsetLeft); b.set(el.offsetLeft) } }
    put(first.current); first.current = false
    const o = new ResizeObserver(() => put(false)); nav.querySelectorAll('button').forEach(x => o.observe(x)); return () => o.disconnect()
  }, [view, narrow])
  return <motion.span ref={ref} className="nav-p" style={{ left, width }} />
}

/** Small confirmation after leaving any field that changed something. */
function Saved() {
  const [on, set] = useState(false)
  useEffect(() => {
    let was: unknown, t: ReturnType<typeof setTimeout>
    const field = (e: Event) => (e.target as Element).matches?.('input:not([type=range],[type=checkbox],[type=file]),textarea,select')
    const i = (e: Event) => { if (field(e)) was = useS.getState() }, o = (e: Event) => { if (field(e) && was && was !== useS.getState()) { set(true); clearTimeout(t); t = setTimeout(() => set(false), 1500) } was = null }
    addEventListener('focusin', i); addEventListener('focusout', o)
    return () => { removeEventListener('focusin', i); removeEventListener('focusout', o); clearTimeout(t) }
  }, [])
  return <AnimatePresence>{on && <motion.div className="saved" role="status" initial={{ opacity: 0, y: -14, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: -10, x: '-50%' }} transition={spring}><Check size={15} strokeWidth={3} />Kaydedildi</motion.div>}</AnimatePresence>
}

function Toasts() {
  const list = useToast(s => s.list)
  return <div className="toasts" role="status"><AnimatePresence mode="popLayout">
    {list.map(t => <motion.div layout key={t.id} className="toast" initial={{ opacity: 0, y: 28, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: .92, transition: { duration: .15 } }} transition={spring}>
      {t.text}{t.undo && <button onClick={() => { t.undo!(); dropToast(t.id) }}>Geri al</button>}</motion.div>)}
  </AnimatePresence></div>
}
