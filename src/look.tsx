import { flushSync } from 'react-dom'
import { motion } from 'motion/react'
import { Check, Play } from 'lucide-react'
import { useS, mut } from './store'
import { Sheet, Btn, spring } from './ui'

/** Colours live in styles.css under [data-look]; bg/a/b here only paint the swatches. */
export const LOOKS = [
  { id: 'java', l: 'Java', bg: '#150e0c', a: '#5b7089', b: '#6b161c', p: ['#231815', '#4A2E27', '#4D0E12', '#A5BCD6', '#F5EFC6'] },
  { id: 'seftali', l: 'Şeftali', bg: '#1b0608', a: '#9c5a4e', b: '#6e2024', p: ['#59171b', '#8a3f3c', '#b9776a', '#fed7b8'] },
  { id: 'sahil', l: 'Sahil', bg: '#E0DDD0', a: '#fdfbf5', b: '#A5C1C4', p: ['#668C9D', '#80A5B0', '#A5C1C4', '#C5D5D0', '#E0DDD0', '#F0E9D9'], light: true },
  { id: 'murdum', l: 'Mürdüm', bg: '#190019', a: '#854F6C', b: '#4a2a72', p: ['#190019', '#2B124C', '#522B5B', '#854F6C', '#DFB6B2', '#FBE4D8'] },
  { id: 'neon', l: 'Mor gece', bg: '#0B0720', a: '#6A2FC8', b: '#47229a', p: ['#0B0720', '#25134D', '#6A2FC8', '#9D71E8', '#D1B8FF', '#F2E9FF'] },
  { id: 'kahve', l: 'Kahve', bg: '#120c09', a: '#7d5636', b: '#4A4A46', p: ['#1A120E', '#3A2418', '#6B4A2E', '#A88462', '#D5C4AE', '#4A4A46'] },
  { id: 'orman', l: 'Orman', bg: '#09140e', a: '#4a6a4b', b: '#3D4337', p: ['#0F1F17', '#1E3A2E', '#3E5A3F', '#6B7F67', '#C7CBB8', '#3D4337'] },
  { id: 'altin', l: 'Altın gece', bg: '#000000', a: '#2b4377', b: '#74490a', p: ['#000000', '#14213D', '#FCA311', '#E5E5E5', '#FFFFFF'] },
  { id: 'diwali', l: 'Diwali', bg: '#180600', a: '#D9480F', b: '#7A1F0B', p: ['#2B0A00', '#7A1F0B', '#D9480F', '#F4A300', '#FFE8A3'] },
  { id: 'yesim', l: 'Yeşim', bg: '#031712', a: '#12987F', b: '#08453A', p: ['#05261F', '#08453A', '#0C6B5B', '#12987F', '#3FC0A6', '#8CDCC9', '#DDF4ED'] },
  { id: 'buzul', l: 'Buzul', bg: '#D0E1F2', a: '#F3F8FD', b: '#9FC0E3', p: ['#223A5E', '#355982', '#4D79A8', '#6E9ECC', '#9FC0E3', '#D0E1F2', '#F3F8FD'], light: true },
  { id: 'hardal', l: 'Hardal', bg: '#191503', a: '#897212', b: '#57470A', p: ['#2B2405', '#57470A', '#897212', '#BFA31C', '#DCC44C', '#EFDF95', '#FBF6D8'] },
  { id: 'flamingo', l: 'Flamingo', bg: '#120C10', a: '#B8006B', b: '#453A40', p: ['#120C10', '#1C1519', '#2B2328', '#453A40', '#B8006B', '#FF199F', '#FF99D4'] },
  { id: 'safir', l: 'Safir', bg: '#050d1a', a: '#4A74A7', b: '#1d3a9a', p: ['#081426', '#142A44', '#4A74A7', '#DCEAF7'] },
  { id: 'liman', l: 'Liman', bg: '#0D1B2A', a: '#415A77', b: '#778D7A', p: ['#0D1B2A', '#1B263B', '#415A77', '#778D7A', '#D4C4A8', '#F4F1DE'] },
  { id: 'erguvan', l: 'Erguvan', bg: '#100b12', a: '#a4567f', b: '#5c3f7d' }, { id: 'safak', l: 'Şafak', bg: '#120c0b', a: '#bd6350', b: '#8c4358' },
  { id: 'bordo', l: 'Bordo', bg: '#12070a', a: '#9c2f49', b: '#5d1a33' }, { id: 'gece', l: 'Gece', bg: '#090c13', a: '#4a68a8', b: '#2d4675' }, { id: 'sedef', l: 'Sedef', bg: '#0c0b0b', a: '#87817a', b: '#5b5754' },
  { id: 'kagit', l: 'Kağıt', bg: '#dedad3', a: '#fbf9f6', b: '#cfc8be', light: true }, { id: 'gul', l: 'Gül', bg: '#ead9df', a: '#fff3f5', b: '#e2b3c4', light: true }, { id: 'gok', l: 'Gökyüzü', bg: '#d3e0ec', a: '#f6fbff', b: '#a3c3e2', light: true },
] as { id: string; l: string; bg: string; a: string; b: string; light?: boolean; p?: string[] }[]

export const paint = (id: string, glow: number) => {
  const l = LOOKS.find(x => x.id === id) ?? LOOKS.find(x => x.id === 'erguvan')!, r = document.documentElement
  Object.assign(r.dataset, { theme: l.light ? 'light' : 'dark', look: l.id }); r.style.setProperty('--glow', String(glow))
}
/** The new look spreads as a circle from the tapped swatch. */
const switchTo = (id: string, e: React.MouseEvent) => {
  const set = () => { mut(s => { s.ui.look = id }); paint(id, useS.getState().ui.glow) }, x = e.clientX || innerWidth / 2, y = e.clientY || innerHeight / 2
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return set()
  const r = document.documentElement; r.classList.add('vt')
  const t = document.startViewTransition(() => flushSync(set))
  t.ready.then(() => r.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.6,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {})
  t.finished.finally(() => r.classList.remove('vt'))
}

export function LookSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ui = useS(s => s.ui)
  return (
    <Sheet open={open} onClose={onClose} title="Görünüm">
      {[['Senin paletlerin', LOOKS.filter(l => l.p)], ['Rich', LOOKS.filter(l => !l.p)]].map(([h, list]) => <div key={h as string} role="radiogroup" aria-label={h as string} className="form"><h3 className="look-h">{h as string}</h3><div className="looks">
        {(list as typeof LOOKS).map(l => (
          <button key={l.id} role="radio" aria-checked={ui.look === l.id} onClick={e => switchTo(l.id, e)}>
            <span className="look" style={{ background: `radial-gradient(circle at 20% 10%, ${l.a}, transparent 70%), radial-gradient(circle at 90% 95%, ${l.b}, transparent 65%), ${l.bg}` }}>
              {l.p && <u aria-hidden>{l.p.map(c => <s key={c} style={{ background: c }} />)}</u>}
              {ui.look === l.id && <motion.i layoutId="look" transition={spring}><Check size={13} strokeWidth={3} /></motion.i>}
            </span>{l.l}
          </button>
        ))}</div></div>)}
      <label className="slide-row"><span>Işık</span><input type="range" min={0.3} max={1.5} step={0.05} value={ui.glow} onChange={e => mut(s => { s.ui.glow = +e.target.value })} style={{ '--v': (ui.glow - .3) / 1.2 } as React.CSSProperties} /></label>
      <label className="toggle-row"><span>Ana sayfada canlı manzara</span><input type="checkbox" className="sw" checked={ui.scene} onChange={e => mut(s => { s.ui.scene = e.target.checked })} /></label>
      <label className="toggle-row"><span>Açılış animasyonu</span><input type="checkbox" className="sw" checked={ui.intro} onChange={e => mut(s => { s.ui.intro = e.target.checked })} /></label>
      <Btn icon={Play} onClick={() => { onClose(); dispatchEvent(new Event('rich-intro')) }}>Açılışı tekrar oynat</Btn>
    </Sheet>
  )
}
