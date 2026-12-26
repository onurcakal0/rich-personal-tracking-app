import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

/* Cards keep their own height and stack in equal lanes, so no row has a hole and no short card is pulled tall. */
export const GAP = 12
export type Item = { id: string; w: number }
export type Pos = { id: string; x: number; w: number; y: number; h: number }
type Lane = { y: number; run: Pos[] }

/** Makes the lanes a..b end at the same line: singles share the slack, a lane left empty under a wide card is taken by its neighbour. */
function level(ls: Lane[], a: number, b: number) {
  const Y = Math.max(...ls.slice(a, b).map(l => l.y))
  const single = (l: Lane) => l.run.filter(p => p.w === 1)
  for (let j = a; j < b; j++) {
    const l = ls[j], r = single(l), add = (Y - l.y) / (r.length || 1)
    if (r.length) { r.forEach((p, k) => { p.y += add * k; p.h += add }); l.y = Y }
  }
  for (let j = a; j < b; j++) {
    const l = ls[j]; if (l.y >= Y - .5) continue
    const wide = l.run[0], k = [j - 1, j + 1].find(k => k >= 0 && k < ls.length && ls[k].run[0] === wide && single(ls[k]).length)
    if (wide && k !== undefined) for (const p of single(ls[k])) { p.x = Math.min(p.x, j); p.w = 2 }
    else if (wide && ls.every(o => !o.run.includes(wide) || o.run.length === 1)) { wide.h += Y - l.y; for (const o of ls) if (o.run[0] === wide) o.y = Y }
    l.y = Y
  }
}

function lay(n: number, items: Item[], h: Record<string, number>, lane: Record<string, number>) {
  const ls: Lane[] = Array.from({ length: n }, () => ({ y: 0, run: [] })), out: Pos[] = [], used: Record<string, number> = {}
  for (const it of items) {
    const w = Math.min(it.w, n), top = (i: number) => Math.max(...ls.slice(i, i + w).map(l => l.y))
    let x = lane[it.id] ?? -1
    if (x < 0 || x + w > n) { x = 0; for (let i = 1; i + w <= n; i++) if (top(i) < top(x) - 1) x = i }
    if (w > 1) level(ls, x, x + w)
    const p = { id: it.id, x, w, y: top(x), h: h[it.id] ?? 150 }; out.push(p); used[it.id] = x
    for (let j = x; j < x + w; j++) { ls[j].y = p.y + p.h + GAP; if (w > 1) ls[j].run = [p]; else ls[j].run.push(p) }
  }
  const ends = ls.map(l => l.y), Y = Math.max(0, ...ends), rough = ends.reduce((a, y) => a + (Y - y) ** 2, 0)
  level(ls, 0, n)
  return { out, used, rough, H: Math.max(0, Y - GAP) }
}

/** Order decides the lane; only the last few single cards may pick another one, so that the lanes end close together. */
export function place(n: number, items: Item[], h: Record<string, number>, keep?: Record<string, number>) {
  if (keep) return lay(n, items, h, keep)
  let best = lay(n, items, h, {})
  const tail: string[] = []; for (let i = items.length - 1; i >= 0 && tail.length < 6 && items[i].w === 1; i--) tail.push(items[i].id)
  if (n < 2 || items.length <= n) return best
  const base = { ...best.used }
  for (let c = 0; c < n ** tail.length; c++) {
    let k = c; const t = { ...base }; for (const id of tail) { t[id] = k % n; k = Math.floor(k / n) }
    const r = lay(n, items, h, t); if (r.rough < best.rough * .98) best = r
  }
  return best
}

export type Lanes = { n: number; H: number; W: number; at: Record<string, Pos> }
export const lanesFor = (W: number) => W < 1000 ? 2 : W < 1700 ? 3 : 4
const width = (W: number, n: number, w: number) => (W - GAP * (n - 1)) / n * w + GAP * (w - 1)
export const box = (l: Lanes, id: string) => { const p = l.at[id]; return p && { position: 'absolute' as const, left: p.x * (width(l.W, l.n, 1) + GAP), top: p.y, width: width(l.W, l.n, p.w), height: p.h } }

export function useLanes(ref: RefObject<HTMLElement | null>, on: boolean, items: (n: number) => Item[]) {
  const [st, set] = useState<Lanes | null>(null), keep = useRef<{ key: string; used: Record<string, number> }>({ key: '', used: {} }), run = useRef(() => {})
  run.current = () => {
    const el = ref.current; if (!el || !on) return
    const W = el.clientWidth, its = items(lanesFor(W)), n = Math.max(1, Math.min(lanesFor(W), its.reduce((a, i) => a + i.w, 0))), h: Record<string, number> = {}, key = n + its.map(i => i.id + i.w).join()
    const els = new Map([...el.children].map(e => [(e as HTMLElement).dataset.lane ?? '', e as HTMLElement]))
    el.classList.add('meas')
    for (const i of its) { const e = els.get(i.id); if (e) e.style.width = width(W, n, Math.min(i.w, n)) + 'px' }
    for (const i of its) h[i.id] = els.get(i.id)?.offsetHeight ?? 150
    el.classList.remove('meas')
    /* A card taller than its slot means the reading was short; what is on screen wins, so text can never spill out. */
    for (const i of its) { const e = els.get(i.id), c = e?.querySelector<HTMLElement>('.card'); if (e && c && c.offsetHeight > e.offsetHeight + 1) h[i.id] = Math.max(h[i.id], c.offsetHeight) }
    /* Ticking a box must not send cards to another lane: lanes are chosen again only when the cards or the width change. */
    const r = place(n, its, h, keep.current.key === key ? keep.current.used : undefined); keep.current = { key, used: r.used }
    const next: Lanes = { n, W, H: r.H, at: Object.fromEntries(r.out.map(p => [p.id, p])) }
    for (const p of r.out) { const e = els.get(p.id); if (e) e.style.width = width(W, n, p.w) + 'px' }
    set(o => o && o.n === n && o.W === W && Math.abs(o.H - r.H) < 1 && r.out.every(p => { const q = o.at[p.id]; return q && q.x === p.x && q.w === p.w && Math.abs(q.y - p.y) < 1 && Math.abs(q.h - p.h) < 1 }) && Object.keys(o.at).length === r.out.length ? o : next)
  }
  const key = on ? items(3).map(i => i.id + i.w).join() : ''
  useLayoutEffect(() => { if (on) run.current(); else set(null) }, [on, key])
  useLayoutEffect(() => {
    const el = ref.current; if (!el || !on) return
    let a = 0, b = 0
    const soon = () => { a ||= window.setTimeout(() => { a = 0; run.current() }, 90); clearTimeout(b); b = window.setTimeout(() => run.current(), 480) }
    const ro = new ResizeObserver(() => run.current()), mo = new MutationObserver(soon), grow = new ResizeObserver(soon)
    ro.observe(el); for (const c of el.querySelectorAll('.card')) grow.observe(c); mo.observe(el, { childList: true, characterData: true, subtree: true }); el.addEventListener('pointerup', soon); el.addEventListener('input', soon); el.addEventListener('load', soon, true); document.fonts?.ready.then(soon)
    return () => { ro.disconnect(); mo.disconnect(); grow.disconnect(); clearTimeout(a); clearTimeout(b); el.removeEventListener('pointerup', soon); el.removeEventListener('input', soon); el.removeEventListener('load', soon, true) }
  }, [on])
  return on ? st : null
}
