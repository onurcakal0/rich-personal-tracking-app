import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useS } from './store'
import { fmt, today } from './lib/date'

const ease = [.76, 0, .18, 1] as const, out = [.2, .8, .2, 1] as const
type Step = 'dark' | 'risk' | 'between' | 'rich' | 'hello' | 'leave'
/** Reel offset in rows: 1 = SK on the baseline, .5 = the wallpaper itself, 0 = CH on the baseline. */
const ROW: Record<Step, number> = { dark: 1, risk: 1, between: .5, rich: 0, hello: 0, leave: 0 }
type Box = [number, number, number, number, number]

/** Where the scene folds into: the date card on the home page, the logo elsewhere. Read from layout, not from its moving entrance. */
const target = (): Box => {
  const el = document.querySelector<HTMLElement>('.hero') ?? document.getElementById('logo')
  if (!el) return [innerHeight / 2, innerWidth / 2, innerHeight / 2, innerWidth / 2, 20]
  let x = 0, y = -scrollY, n: HTMLElement | null = el
  while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null }
  return [y, innerWidth - x - el.offsetWidth, innerHeight - y - el.offsetHeight, x, el.id === 'logo' ? 11 : 22]
}

export function Intro({ onLeave, onDone }: { onLeave: () => void; onDone: () => void }) {
  const [step, set] = useState<Step>('dark')
  const [box, setBox] = useState<Box | null>(null)
  const still = useReducedMotion()
  const name = useS(s => s.profile.name).trim().split(/\s+/)[0].toLocaleUpperCase('tr')

  useEffect(() => {
    const at: [number, Step][] = still ? [[0, 'hello'], [1500, 'leave']] : [[60, 'risk'], [1600, 'between'], [2600, 'rich'], [3550, 'hello'], [5900, 'leave']]
    const ts = at.map(([ms, s]) => setTimeout(() => set(s), ms))
    const skip = () => { ts.forEach(clearTimeout); set('leave') }
    addEventListener('pointerdown', skip); addEventListener('keydown', skip)
    return () => { ts.forEach(clearTimeout); removeEventListener('pointerdown', skip); removeEventListener('keydown', skip) }
  }, [still])

  useEffect(() => {
    if (step !== 'leave') return
    onLeave()
    /* the page mounts now; measure once it has a layout */
    const m = setTimeout(() => setBox(target()), 40), t = setTimeout(onDone, still ? 300 : 1000)
    return () => { clearTimeout(m); clearTimeout(t) }
  }, [step])

  const h = new Date().getHours(), hi = h < 5 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar'
  const open = step !== 'dark', hello = step === 'hello' || step === 'leave'
  const paper = open ? 'inset(0px 0px 0px 0px round 0px)' : `inset(${innerHeight / 2 - 1}px ${innerWidth * .32}px ${innerHeight / 2 - 1}px ${innerWidth * .32}px round 2px)`
  const fold = box ? `inset(${box[0]}px ${box[1]}px ${box[2]}px ${box[3]}px round ${box[4]}px)` : 'inset(0px 0px 0px 0px round 0px)'
  /* the last letters of RICH roll into the first letters of the name */
  const roll = (i: number) => ({ duration: .8, ease, delay: i * .085 })
  return (
    <motion.div className="intro" aria-label={`Hoş geldin ${name}`} role="img" initial={{ clipPath: fold }} animate={{ clipPath: fold, opacity: box ? [1, 1, 0] : 1 }} transition={{ duration: still ? .25 : .9, ease, opacity: { duration: still ? .25 : .95, times: [0, .72, 1] } }}>
      <div className="intro-dark" />
      <motion.div className="paper" initial={{ clipPath: paper }} animate={{ clipPath: paper }} transition={{ duration: still ? 0 : .9, ease }}>
        <div className="word">
          {['R', 'I'].map((c, i) => <motion.span key={c} className="cell" initial={{ opacity: 0, y: '.35em', filter: 'blur(10px)' }} animate={open ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}} transition={{ duration: .7, delay: .45 + i * .11, ease: out }}><motion.span animate={{ y: hello ? '-120%' : '0%' }} transition={roll(i)}>{c}</motion.span></motion.span>)}
          <motion.span className={`reel2 ${step === 'between' ? 'mid2' : ''}`} initial={{ opacity: 0, filter: 'blur(10px)' }} animate={open ? { opacity: 1, filter: 'blur(0px)' } : {}} transition={{ duration: .7, delay: .67, ease: out }}>
            <motion.span className="reel2-c" initial={false} animate={{ y: `${1 - ROW[step]}em` }} transition={still ? { duration: 0 } : step === 'rich' ? { type: 'spring', stiffness: 130, damping: 17 } : { duration: .85, ease }}>
              <span>{['C', 'H'].map((c, i) => <motion.span key={c} animate={{ y: hello ? '-120%' : '0%' }} transition={roll(i + 2)}>{c}</motion.span>)}</span><span>SK</span>
            </motion.span>
          </motion.span>
        </div>
        <motion.div className="year" initial={{ opacity: 0 }} animate={{ opacity: open && !hello ? 1 : 0 }} transition={{ duration: hello ? .25 : .5, delay: step === 'risk' ? 1 : 0 }}>
          202<span className="year-r"><motion.span initial={false} animate={{ y: ROW[step] ? '0em' : '-1.2em' }} transition={{ type: 'spring', stiffness: 130, damping: 17 }}><span>6</span><span>7</span></motion.span></span>
        </motion.div>
      </motion.div>
      {/* light rises from the baseline and turns the paper into the room of the app */}
      <motion.div className="room" initial={{ clipPath: 'inset(100% 0% 0% 0%)' }} animate={{ clipPath: hello ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' }} transition={{ duration: still ? 0 : .95, ease }}>
        <motion.i className="room-l" animate={hello ? { scale: 1, opacity: 1 } : { scale: .5, opacity: 0 }} initial={{ scale: .5, opacity: 0 }} transition={{ duration: 2.4, ease: out, delay: .15 }} />
      </motion.div>
      <motion.div className="hello" animate={{ opacity: step === 'leave' ? 0 : 1, scale: step === 'leave' ? .92 : 1 }} transition={{ duration: .35, ease }}>
        <div className="hl-t"><motion.span initial={{ y: '115%' }} animate={{ y: hello ? '0%' : '115%' }} transition={{ duration: .85, ease: out, delay: .42 }}>Hoş geldin</motion.span></div>
        {name && <div className="hl-n" style={{ '--n': Math.max(4, name.length) } as React.CSSProperties}>{[...name].map((c, i) => <span key={i}><motion.b initial={{ y: '118%' }} animate={{ y: hello ? '0%' : '118%' }} transition={still ? { duration: 0 } : { type: 'spring', stiffness: 105, damping: 16, delay: .36 + i * .085 }}>{c}</motion.b><motion.em aria-hidden initial={{ y: '118%', opacity: .8 }} animate={hello ? { y: '-118%', opacity: 0 } : { y: '118%', opacity: .8 }} transition={{ duration: 1.05, ease, delay: .2 + i * .085 }}>{c}</motion.em></span>)}</div>}
        <motion.p initial={{ opacity: 0, y: 12 }} animate={hello ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }} transition={{ duration: .6, ease: out, delay: .95 }}>{hi}. {fmt(today(), { day: 'numeric', month: 'long', weekday: 'long' })}</motion.p>
      </motion.div>
    </motion.div>
  )
}

export const Logo = () => (
  <span id="logo" className="logo" aria-hidden><span>RI</span><span className="logo-r"><span>CH</span><span>SK</span></span></span>
)
