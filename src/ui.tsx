import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type CSSProperties, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { Check as CheckIcon, Minus, Plus, X, type LucideIcon } from 'lucide-react'
import { clamp } from './lib/date'

/** Which way the last tab change went: 1 right, -1 left. New cards come in from that side. */
export const travel = { dir: 0 }
export const spring = { type: 'spring', stiffness: 420, damping: 34 } as const
export const soft = { type: 'spring', stiffness: 170, damping: 24 } as const

/* All cards are windows onto one page-sized light. Each card only needs to know where it sits. */
const lit = new Set<HTMLElement>()
let raf = 0
const place = () => {
  raf = 0
  const v = document.getElementById('view')
  /* cards measure from the top of the page, so the light has to reach the end of the page, header included */
  document.documentElement.style.setProperty('--ph', Math.max(innerHeight, v ? v.offsetTop + v.offsetHeight : 0) + 'px')
  const spots = [...lit].map(el => { let x = 0, y = 0, n: HTMLElement | null = el; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null } return [el, x, y] as const })
  for (const [el, x, y] of spots) { el.style.setProperty('--ox', -x + 'px'); el.style.setProperty('--oy', -y + 'px') }
}
export const queue = () => { raf ||= requestAnimationFrame(place) }
const ro = new ResizeObserver(queue)
addEventListener('resize', queue)
export const useLit = () => useCallback((el: HTMLElement | null) => {
  if (!el) return
  lit.add(el); ro.observe(el); queue()
  return () => { lit.delete(el); ro.unobserve(el); queue() }
}, [])

export function Card({ title, icon: Icon, right, children, className = '', i = 0, style }: { title?: string; icon?: LucideIcon; right?: ReactNode; children: ReactNode; className?: string; i?: number; style?: CSSProperties }) {
  const ref = useLit()
  return (
    <motion.section ref={ref} className={`card ${className}`} style={style}
      initial={{ opacity: 0, y: 18, x: travel.dir * 54, scale: .95 }} animate={{ opacity: 1, y: 0, x: 0, scale: 1 }} transition={{ ...soft, delay: .04 + i * .05 }}>
      {title && <header className="card-h">{Icon && <span className="tile"><Icon size={15} /></span>}<h2>{title}</h2>{right !== undefined && <div className="card-r">{right}</div>}</header>}
      {children}
    </motion.section>
  )
}

/** Odometer number: every digit is a reel. */
export function Num({ v, d = 0, className = '' }: { v: number | string; d?: number; className?: string }) {
  const s = typeof v === 'string' ? v : v.toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: d })
  const chars = [...s]
  return (
    <span className={`num ${className}`} role="text" aria-label={s}>
      <AnimatePresence initial={false} mode="popLayout">
        {chars.map((c, i) => {
          const k = chars.length - i
          return /\d/.test(c)
            ? <motion.span key={'d' + k} className="reel" aria-hidden initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }} transition={{ duration: .25 }}>
                <span className="reel-g">{c}</span>
                <motion.span className="reel-c" initial={false} animate={{ y: `${-c * 10}%` }} transition={{ type: 'spring', stiffness: 190, damping: 23, delay: (k - 1) * .02 }}>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <span key={n}>{n}</span>)}
                </motion.span>
              </motion.span>
            : <motion.span key={'c' + k + c} aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{c}</motion.span>
        })}
      </AnimatePresence>
    </span>
  )
}

export function Ring({ pct, size = 92, w = 8, children, label }: { pct: number; size?: number; w?: number; children?: ReactNode; label?: string }) {
  const r = (size - w) / 2, L = 2 * Math.PI * r, p = clamp(pct, 0, 1)
  return (
    <div className="ring" style={{ width: size, height: size }} role="img" aria-label={label ?? `Yüzde ${Math.round(p * 100)}`}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={w} className="ring-t" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} strokeWidth={w} className="ring-f" strokeDasharray={L} initial={{ strokeDashoffset: L }} animate={{ strokeDashoffset: L * (1 - p), opacity: p > 0 ? 1 : 0 }} transition={{ type: 'spring', stiffness: 60, damping: 17 }} />
      </svg>
      <div className="ring-c">{children}</div>
    </div>
  )
}

export function Bar({ pct, h = 6 }: { pct: number; h?: number }) {
  return <div className="bar" style={{ height: h }}><motion.i initial={{ width: 0 }} animate={{ width: `${clamp(pct, 0, 1) * 100}%` }} transition={{ type: 'spring', stiffness: 80, damping: 20 }} /></div>
}

export function Check({ on, onClick, label, size = 22 }: { on: boolean; onClick: () => void; label: string; size?: number }) {
  return (
    <button type="button" className={`check ${on ? 'on' : ''}`} style={{ width: size, height: size }} role="checkbox" aria-checked={on} aria-label={label} onClick={e => { e.stopPropagation(); onClick() }}>
      <AnimatePresence>
        {on && <motion.span key="f" className="check-f" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring}><CheckIcon size={size * .62} strokeWidth={3.2} /></motion.span>}
        {on && <motion.span key="r" className="check-r" initial={{ scale: .6, opacity: .8 }} animate={{ scale: 2.1, opacity: 0 }} transition={{ duration: .55, ease: 'easeOut' }} />}
      </AnimatePresence>
    </button>
  )
}

export function Btn({ children, onClick, kind = 'ghost', icon: Icon, className = '', disabled, label, type = 'button' }: { children?: ReactNode; onClick?: () => void; kind?: 'solid' | 'ghost' | 'bare'; icon?: LucideIcon; className?: string; disabled?: boolean; label?: string; type?: 'button' | 'submit' }) {
  return <motion.button type={type} className={`btn ${kind} ${children ? '' : 'round'} ${className}`} whileTap={{ scale: .93 }} transition={spring} onClick={onClick} disabled={disabled} aria-label={label} title={children ? undefined : label}>{Icon && <Icon size={16} />}{children}</motion.button>
}
export const PlusMinus = ({ onMinus, onPlus, what }: { onMinus: () => void; onPlus: () => void; what: string }) => (
  <div className="pm"><Btn icon={Minus} onClick={onMinus} label={`${what} azalt`} /><Btn kind="solid" icon={Plus} onClick={onPlus} label={`${what} artır`} /></div>
)

export function Seg<T extends string>({ value, onChange, items, id, wrap }: { value: T; onChange: (v: T) => void; items: readonly (T | { v: T; l: ReactNode })[]; id: string; wrap?: boolean }) {
  return (
    <div className={`seg ${wrap ? 'wrap' : ''}`} role="radiogroup">
      {items.map(x => {
        const v = typeof x === 'object' ? x.v : x, l = typeof x === 'object' ? x.l : x
        return <button type="button" key={v} role="radio" aria-checked={v === value} className={v === value ? 'on' : ''} onClick={() => onChange(v)}>
          {v === value && <motion.span layoutId={'seg-' + id} className="seg-p" transition={spring} />}<span>{l}</span></button>
      })}
    </div>
  )
}

export function Sheet({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose); close.current = onClose
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current() }
      if (e.key === 'Tab' && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>('button:not(:disabled),input,select,textarea')].filter(x => x.offsetParent)
        const a = f[0], z = f.at(-1)
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z?.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a?.focus() }
      }
    }
    addEventListener('keydown', k)
    const id = setTimeout(() => { if (!ref.current?.contains(document.activeElement)) (ref.current?.querySelector<HTMLElement>('[data-first]') ?? ref.current)?.focus() }, 40)
    return () => { removeEventListener('keydown', k); clearTimeout(id); prev?.focus?.() }
  }, [open])
  return (
    <AnimatePresence>
      {open && <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .18 }} onPointerDown={e => e.target === e.currentTarget && onClose()}>
        <motion.div ref={ref} tabIndex={-1} className={`sheet ${wide ? 'wide' : ''}`} role="dialog" aria-modal aria-label={title} initial={{ opacity: 0, y: 34, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: .97, transition: { duration: .15 } }} transition={soft}>
          <header><h2>{title}</h2><Btn kind="bare" icon={X} onClick={onClose} label="Kapat" /></header>
          <div className="sheet-b">{children}</div>
        </motion.div>
      </motion.div>}
    </AnimatePresence>
  )
}

export const Field = ({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) => <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input autoComplete="off" {...p} className={`in ${p.className ?? ''}`} />

/** Number input that keeps what was typed ("72,") until blur. */
export function NumIn({ v, on, suffix, max = 99999, ...p }: { v: number; on: (n: number) => void; suffix?: string; max?: number } & Omit<InputHTMLAttributes<HTMLInputElement>, 'max'>) {
  const [s, set] = useState<string | null>(null)
  return <span className="numin"><input {...p} inputMode="decimal" autoComplete="off" className={`in ${p.className ?? ''}`} value={s ?? (v ? String(v).replace('.', ',') : '')} placeholder={p.placeholder ?? '0'}
    onChange={e => { const t = e.target.value.replace(/[^\d.,]/g, ''); set(t); const n = parseFloat(t.replace(',', '.')); on(clamp(Number.isFinite(n) ? n : 0, 0, max)) }} onBlur={() => set(null)} />{suffix && <em>{suffix}</em>}</span>
}

/** Textarea that grows with its text. */
export function Grow({ value, inner, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { inner?: (el: HTMLTextAreaElement | null) => void }) {
  const ref = useRef<HTMLTextAreaElement | null>(null)
  const fit = () => { const el = ref.current; if (el) { el.style.height = '0'; el.style.height = el.scrollHeight + 'px' } }
  useLayoutEffect(fit, [value, p.className])
  useEffect(() => { let w = 0; const ro = new ResizeObserver(([e]) => { if (Math.abs(e.contentRect.width - w) > .5) { w = e.contentRect.width; fit() } }); if (ref.current) ro.observe(ref.current); document.fonts?.ready.then(fit); return () => ro.disconnect() }, [])
  return <textarea rows={1} {...p} value={value} ref={el => { ref.current = el; inner?.(el) }} />
}

/** One-line adder used by every list. */
export function Adder({ placeholder, onAdd, icon: Icon = Plus }: { placeholder: string; onAdd: (t: string) => void; icon?: LucideIcon }) {
  const [t, set] = useState('')
  return <form className="adder" onSubmit={e => { e.preventDefault(); if (t.trim()) { onAdd(t.trim()); set('') } }}><Icon size={16} /><input value={t} onChange={e => set(e.target.value)} placeholder={placeholder} aria-label={placeholder} /><AnimatePresence>{t && <motion.button type="submit" initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>Ekle</motion.button>}</AnimatePresence></form>
}

export const Empty = ({ icon: Icon, title, text, children }: { icon: LucideIcon; title: string; text: string; children?: ReactNode }) => (
  <div className="empty"><motion.span className="empty-i" animate={useReducedMotion() ? undefined : { y: [0, -5, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}><Icon size={24} /></motion.span><b>{title}</b><p>{text}</p>{children}</div>
)

/** Single-series columns with a target line, tap or hover for the value. */
export function Columns({ data, goal, unit, h = 120, fmtV = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) }: { data: { l: string; v: number; full?: string; now?: boolean }[]; goal?: number; unit: string; h?: number; fmtV?: (n: number) => string }) {
  const [hov, set] = useState<number | null>(null)
  const max = Math.max(goal ?? 0, ...data.map(d => d.v)) * 1.08 || 1
  return (
    <div className={`cols ${data.length > 9 ? 'many' : ''}`} style={{ height: h + 22 }} onPointerLeave={() => set(null)}>
      {!!goal && <div className="cols-g" style={{ bottom: 22 + (goal / max) * h }} />}
      {data.map((d, i) => (
        <button type="button" key={i} className={`col ${d.now ? 'now' : ''}`} onPointerEnter={() => set(i)} onFocus={() => set(i)} onBlur={() => set(null)} aria-label={`${d.full ?? d.l}: ${fmtV(d.v)} ${unit}`}>
          <span className="col-a" style={{ height: h }}><motion.i initial={{ height: 0 }} animate={{ height: d.v ? Math.max(4, (d.v / max) * h) : 3 }} transition={{ ...soft, delay: i * .02 }} className={d.v ? '' : 'zero'} /></span>
          <small>{d.l}</small>
          {hov === i && <span className={`tip ${i === 0 ? 'l' : i === data.length - 1 ? 'r' : ''}`} style={{ bottom: 28 + (d.v / max) * h }}><b>{d.v ? `${fmtV(d.v)} ${unit}` : 'Kayıt yok'}</b>{d.full && <em>{d.full}</em>}</span>}
        </button>
      ))}
    </div>
  )
}

/** Single-series line with crosshair. */
export function Line({ data, unit, h = 130 }: { data: { l: string; v: number }[]; unit: string; h?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const [hov, set] = useState<number | null>(null)
  useLayoutEffect(() => { const o = new ResizeObserver(([e]) => setW(e.contentRect.width)); o.observe(box.current!); return () => o.disconnect() }, [])
  const vs = data.map(d => d.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = (hi - lo) * .2 || 1
  const X = (i: number) => 10 + (data.length > 1 ? i / (data.length - 1) : .5) * (w - 20), Y = (v: number) => h - 10 - ((v - lo + pad) / (hi - lo + 2 * pad)) * (h - 24)
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(d.v).toFixed(1)}`).join('')
  const s = hov ?? data.length - 1
  return (
    <div ref={box} className="line" onPointerLeave={() => set(null)} onPointerMove={e => { const r = box.current!.getBoundingClientRect(); set(clamp(Math.round(((e.clientX - r.left - 10) / (w - 20)) * (data.length - 1)), 0, data.length - 1)) }}>
      {w > 0 && data.length > 0 && <>
        <svg width={w} height={h} role="img" aria-label={data.map(d => `${d.l}: ${d.v} ${unit}`).join(', ')}>
          <motion.path key={data.length} d={path} className="line-p" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: [.2, .8, .2, 1] }} />
          {hov !== null && <line x1={X(s)} x2={X(s)} y1={0} y2={h} className="line-x" />}
          <circle cx={X(s)} cy={Y(data[s].v)} r={5} className="line-d" />
        </svg>
        <div className="line-l"><span>{data[0].l}</span><b>{data[s].l}: {data[s].v.toLocaleString('tr-TR')} {unit}</b></div>
      </>}
    </div>
  )
}

/** Drag the knob to the end to finish something that deserves more than a tick. */
export function SlideDone({ done, text, doneText, onDone, onUndo }: { done: boolean; text: string; doneText: string; onDone: () => void; onUndo?: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [x, setX] = useState(0)
  const [drag, setDrag] = useState(false)
  const from = useRef(0)
  const max = () => (box.current?.offsetWidth ?? 200) - 48
  const end = () => { if (!drag) return; setDrag(false); if (x > max() * .82) { onDone(); setX(0) } else setX(0) }
  if (done) return <motion.button type="button" className="slide done" onClick={onUndo} initial={{ scale: .97 }} animate={{ scale: 1 }} transition={spring} title={onUndo ? 'Geri almak için dokun' : undefined}><CheckIcon size={16} strokeWidth={3} />{doneText}</motion.button>
  return (
    <div className="slide" ref={box}>
      <motion.i animate={{ width: x + 48 }} transition={drag ? { duration: 0 } : spring} />
      <span style={{ opacity: 1 - Math.min(1, x / 120) }}>{text}</span>
      <motion.button type="button" aria-label={text} animate={{ x }} transition={drag ? { duration: 0 } : spring}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); from.current = e.clientX; setDrag(true) }}
        onPointerMove={e => drag && setX(clamp(e.clientX - from.current, 0, max()))} onPointerUp={end} onPointerCancel={end}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDone() } }}><CheckIcon size={17} strokeWidth={2.6} /></motion.button>
    </div>
  )
}

/** Sleep dial: ticks light up to the needle; drag anywhere on the arc. */
export function Dial({ v, on, goal }: { v: number; on: (n: number) => void; goal: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const MAX = 12, N = 49, cx = 120, cy = 112
  const pt = (t: number, r: number) => { const a = Math.PI * (1 - t); return [cx + Math.cos(a) * r, cy - Math.sin(a) * r] }
  const move = (e: React.PointerEvent) => {
    const b = ref.current!.getBoundingClientRect(), k = 240 / b.width
    let a = Math.atan2(cy - (e.clientY - b.top) * k, (e.clientX - b.left) * k - cx)
    if (a < 0) a = a < -Math.PI / 2 ? Math.PI : 0
    on(Math.round((1 - a / Math.PI) * MAX * 4) / 4)
  }
  const t = clamp(v / MAX, 0, 1), [nx, ny] = pt(t, 84)
  const word = !v ? 'Kaydır' : v < goal - 2 ? 'Az' : v < goal - .5 ? 'Orta' : v <= goal + 1.5 ? 'İyi' : 'Fazla'
  return (
    <div className="dial">
      <svg ref={ref} viewBox="0 0 240 124" role="slider" tabIndex={0} aria-label="Uyku saati" aria-valuemin={0} aria-valuemax={MAX} aria-valuenow={v}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }} onPointerMove={e => e.buttons && move(e)}
        onKeyDown={e => { const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? .25 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -.25 : 0; if (d) { e.preventDefault(); on(clamp(v + d, 0, MAX)) } }}>
        {Array.from({ length: N }, (_, i) => {
          const u = i / (N - 1), lit = v > 0 && u <= t + .001, near = Math.max(0, 1 - Math.abs(u - t) * 9), [x1, y1] = pt(u, 92), [x2, y2] = pt(u, (i % 4 ? 101 : 106) + (v ? near * 6 : 0))
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={lit ? 'lit' : ''} />
        })}
        <circle cx={pt(goal / MAX, 78)[0]} cy={pt(goal / MAX, 78)[1]} r={2.6} className="dial-g" />
        {v > 0 && <g className="dial-k"><circle cx={nx} cy={ny} r={10} /><circle cx={nx - 3} cy={ny - 2.5} r={2} className="cr" /><circle cx={nx + 3} cy={ny + 2.5} r={1.6} className="cr" /></g>}
      </svg>
      <div className="dial-c"><div className="big"><Num v={Math.floor(v)} />:<Num v={String(Math.round((v % 1) * 60)).padStart(2, '0')} /></div><small>{word}</small></div>
    </div>
  )
}

/** A glass that fills, sloshes and bubbles. */
export function Glass({ pct }: { pct: number }) {
  const p = clamp(pct, 0, 1)
  return (
    <svg className="glass" viewBox="0 0 80 100" aria-hidden>
      <defs><clipPath id="gl"><path d="M9 6H71L64.5 88Q64 94 58 94H22Q16 94 15.5 88Z" /></clipPath>
        <linearGradient id="wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--water1)" /><stop offset="1" stopColor="var(--water2)" /></linearGradient></defs>
      <g clipPath="url(#gl)">
        <rect width="80" height="100" className="glass-b" />
        <motion.g initial={false} animate={{ y: 96 - p * 84 }} transition={{ type: 'spring', stiffness: 60, damping: 9 }}>
          <path className="wave w2" d="M-80 3Q-70 -2 -60 3T-40 3T-20 3T0 3T20 3T40 3T60 3T80 3T100 3T120 3T140 3T160 3V110H-80Z" />
          <path className="wave" d="M-80 3Q-70 7 -60 3T-40 3T-20 3T0 3T20 3T40 3T60 3T80 3T100 3T120 3T140 3T160 3V110H-80Z" fill="url(#wt)" />
          {p > 0 && [24, 38, 52, 45].map((x, i) => <circle key={x} cx={x} cy={80} r={1.3 + (i % 2)} className="bub" style={{ animationDelay: `${i * 1.1}s`, animationDuration: `${3.4 + i * .7}s` }} />)}
        </motion.g>
        <path d="M17 12L21 80" className="glass-s" />
      </g>
      <path d="M9 6H71L64.5 88Q64 94 58 94H22Q16 94 15.5 88Z" className="glass-o" />
    </svg>
  )
}

/** Page title whose letters climb out of a mask when the page opens. */
export const Title = ({ children }: { children: string }) => <h1 className="title" aria-label={children}>{[...children].map((c, i) => <span key={i} aria-hidden><motion.b initial={{ y: '112%', rotate: 7 }} animate={{ y: '0%', rotate: 0 }} transition={{ type: 'spring', stiffness: 170, damping: 19, delay: .05 + i * .026 }}>{c === ' ' ? '\u00a0' : c}</motion.b></span>)}</h1>

/** Pitcher that tips over the glass once every time n grows. */
export function Jug({ n }: { n: number }) {
  return <AnimatePresence>{n > 0 && <motion.svg key={n} className="jug" viewBox="0 0 90 120" aria-hidden initial={{ opacity: 0, y: -8 }} animate={{ opacity: [0, 1, 1, 0], y: 0 }} transition={{ duration: 1.25, times: [0, .14, .8, 1] }}>
    <motion.path d="M34 34V112" stroke="var(--water1)" strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0, pathOffset: 0 }} animate={{ pathLength: [0, 1, 1, 0], pathOffset: [0, 0, 0, 1] }} transition={{ duration: .85, delay: .24, times: [0, .3, .7, 1] }} />
    <motion.g style={{ transformOrigin: '60px 22px' }} initial={{ rotate: 0 }} animate={{ rotate: [0, -58, -58, 0] }} transition={{ duration: 1.1, times: [0, .24, .72, 1] }}><path d="M44 6H76L72 40Q71 44 67 44H53Q49 44 48 40Z" fill="rgb(255 255 255 / .22)" stroke="var(--ink2)" strokeWidth="1.8" /><path d="M46.500 20H74L72 39Q71 42 67 42H53Q49.500 42 49 39Z" fill="var(--water2)" opacity=".85" /><path d="M76 12Q90 14 86 27Q83 35 73 34" fill="none" stroke="var(--ink2)" strokeWidth="2.4" /></motion.g></motion.svg>}</AnimatePresence>
}

/** Closes the keyboard and confirms. Values are already stored as they are typed; this is the reassurance. */
export const SaveBtn = ({ onDone }: { onDone?: () => void }) => { const [ok, set] = useState(false); return <Btn kind="solid" icon={CheckIcon} onClick={() => { (document.activeElement as HTMLElement | null)?.blur(); set(true); setTimeout(() => { set(false); onDone?.() }, onDone ? 550 : 1800) }}>{ok ? 'Kaydedildi' : 'Kaydet'}</Btn> }
