import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { SKY, phase } from './scene'
import { weeks } from './git'
import { fmt } from './lib/date'

/** Pixel İstanbul: every building is a week, every lit window a commit. The idea is from onurcakal.com, redrawn for the app. */
export function City({ n, height = 260 }: { n: Record<string, number>; height?: number }) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), [w, setW] = useState(0), [hov, setHov] = useState<number | null>(null)
  const P = w > 700 ? 3 : 2.5, W = Math.ceil(w / P), H = Math.floor(height / P), bw = w > 700 ? 7 : 8, k = Math.max(1, Math.min(53, Math.floor((W - 6) / bw))), list = weeks(n, k), x0 = Math.floor((W - k * bw) / 2), sea = Math.floor(H * .83)
  useLayoutEffect(() => { const o = new ResizeObserver(([e]) => setW(e.contentRect.width)); o.observe(box.current!); return () => o.disconnect() }, [])
  useEffect(() => {
    const c = cv.current?.getContext('2d'); if (!c || !W) return
    const ph = phase(new Date().getHours()), S = SKY[ph], night = S.dark > .5, still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const r = (x: number, y: number, a: number, b: number, f: string) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)) }, rnd = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v) }
    const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a: string, b: string, t: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join()})` }
    const back = document.createElement('canvas'); back.width = W; back.height = H
    const paint = (t: number) => {
      c.clearRect(0, 0, W, H); c.drawImage(back, 0, 0)
      if (night) for (let i = 0; i < W / 9; i++) if ((i + Math.floor(t / 5)) % 7) r(rnd(i) * W, rnd(i + 99) * H * .5, 1, 1, i % 3 ? '#ffffff88' : '#ffffffdd')
      /* cars on the bridge */
      for (let i = 0; i < 5; i++) r((i * W / 5 + t * (i % 2 ? .7 : -.6) + W * 9) % W, sea - 14 + (i % 2), 2, 1, i % 2 ? '#ffe6a8' : '#ff7a6b')
      list.forEach((q, i) => {
        const x = x0 + i * bw, cols = Math.floor((bw - 2) / 2), rows = Math.min(Math.ceil(q.c / cols), Math.floor((sea - 8) / 2)), h = 5 + rows * 2, now = i === k - 1, on = i === hov, base = mix(S.near, S.pine, .55)
        r(x, sea - h, bw - 1, h, on ? mix(S.near, '#ffffff', .3) : now ? mix(S.near, S.pine, .2) : base); r(x, sea - h, bw - 1, 1, mix(S.near, '#ffffff', now ? .5 : .16)); if (h > 26) r(x + Math.floor(bw / 2) - 1, sea - h - 4, 1, 4, base)
        for (let j = 0; j < Math.min(q.c, rows * cols); j++) { const wx = x + 1 + (j % cols) * 2, wy = sea - 4 - Math.floor(j / cols) * 2, tw = !still && (i * 31 + j * 17 + Math.floor(t / 9)) % 97 === 0; r(wx, wy, 1, 1, tw ? '#fff6d8' : '#ffd27a') }
        for (let j = 0; j < Math.min(6, q.c); j++) { const yy = sea + 2 + j * 2; if (yy < H) r(x + 1 + ((j * 3 + Math.floor(t / 3) + i) % (bw - 2)), yy, 2, 1, '#ffd27a66') }
      })
      /* ferry */
      const fx = ((t * .22) % (W + 40)) - 24, fy = sea + 5; r(fx, fy, 18, 3, '#20283c'); r(fx + 2, fy - 3, 14, 3, '#f3eee2'); r(fx + 5, fy - 5, 8, 2, '#e4dccb'); r(fx + 8, fy - 8, 2, 3, '#e0a23c'); for (let i = 0; i < 5; i++) r(fx + 4 + i * 2, fy - 2, 1, 1, '#ffd27a')
      for (let i = 0; i < W / 7; i++) r((rnd(i + 7) * W + t * .15 * (i % 2 ? 1 : -1) + W) % W, sea + 2 + rnd(i + 50) * (H - sea - 3), 3 + (i % 3), 1, night ? '#ffffff1c' : '#ffffff3a')
    }
    {
      const main = c, b = back.getContext('2d')!, q = (x: number, y: number, a: number, d: number, f: string) => { b.fillStyle = f; b.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(d)) }; void main
      const N = 14; for (let i = 0; i < N; i++) { const t = i / (N - 1), col = t < .55 ? mix(S.a, S.b, t / .55) : mix(S.b, S.c, (t - .55) / .45); q(0, i * sea / N, W, sea / N + 1, col); if (i) for (let x = i % 2; x < W; x += 2) q(x, i * sea / N - 1, 1, 1, col) }
      const m = night ? '#eef1ff' : '#fff1c9', mx = W * .82, my = H * .2, mr = w > 700 ? 10 : 8; for (let y = -mr; y <= mr; y++) { const hw = Math.floor(Math.sqrt(mr * mr - y * y)); q(mx - hw, my + y, hw * 2, 1, m) }
      const far = mix(S.far, S.c, .18), dome = (cx: number, rad: number, base: number) => { for (let y = 0; y <= rad; y++) { const hw = Math.floor(Math.sqrt(rad * rad - y * y)); q(cx - hw, base - y, hw * 2, 1, far) } q(cx, base - rad - 3, 1, 3, far) }
      for (let x = 0; x < W; x++) q(x, sea - 9 - Math.floor(4 * Math.sin(x / 19) + 3 * Math.sin(x / 7.3) + 5 * Math.sin(x / 47)), 1, 24, far)
      const mosque = (cx: number, s: number) => { q(cx - 13 * s, sea - 22 * s, 26 * s, 14 * s, far); dome(cx, Math.round(9 * s), sea - 22 * s); dome(cx - 11 * s, Math.round(4 * s), sea - 18 * s); dome(cx + 11 * s, Math.round(4 * s), sea - 18 * s); for (const o of [-19, 19]) { q(cx + o * s, sea - 45 * s, 2, 38 * s, far); q(cx + o * s - 1, sea - 32 * s, 4, 1, far) } }
      mosque(W * .3, w > 700 ? 1.1 : .9); if (w > 700) { mosque(W * .56, .8); q(W * .69, sea - 34, 8, 26, far); for (let i = 0; i < 10; i++) q(W * .69 - 1 + i * .5, sea - 35 - i, 10 - i, 1, far) }
      const br = mix(S.snow, S.b, night ? .45 : .2), t1 = Math.floor(W * .12), t2 = Math.floor(W * .88), top = sea - Math.floor(H * .44), deck = sea - 13; q(0, deck, W, 1, br); for (const x of [t1, t2]) { q(x, top, 2, sea - top, br); q(x + 5, top, 2, sea - top, br); for (let y = top + 3; y < sea; y += 9) q(x, y, 7, 1, br) }
      for (let x = 0; x < W; x++) { const y = x < t1 ? top + (deck - top) * ((t1 - x) / (t1 + 14)) ** 1.35 : x > t2 + 6 ? top + (deck - top) * ((x - t2 - 6) / (W - t2 + 8)) ** 1.35 : deck - 2 - (deck - top - 2) * (2 * (x - t1 - 3) / (t2 - t1) - 1) ** 2; if (y < deck) { q(x, y, 1, 1, br); if (x % 5 === 0) q(x, y, 1, deck - y, mix(S.snow, S.b, .7)) } }
      const wa = mix(S.a, S.near, .35); for (let y = sea; y < H; y++) q(0, y, W, 1, mix(night ? '#16224a' : '#3a6fa0', '#0a1230', (y - sea) / (H - sea) * (night ? .8 : .45))); q(0, sea, W, 1, wa)
    }
    let t = 0; paint(0); if (still) return
    const id = setInterval(() => { if (!document.hidden) paint(++t) }, 110); return () => clearInterval(id)
  }, [W, H, k, hov, JSON.stringify(list)])
  const pick = (e: React.PointerEvent) => { const b = box.current!.getBoundingClientRect(), i = Math.floor(((e.clientX - b.left) / P - x0) / bw); setHov(i >= 0 && i < k ? i : null) }
  return <div className="city" ref={box} style={{ height }} onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setHov(null)} role="img" aria-label={`Son ${k} haftanın commit şehri`}>
    <canvas ref={cv} width={W} height={H} style={{ width: W * P, height: H * P }} />
    <AnimatePresence>{hov !== null && list[hov] && <motion.span className="tip" style={{ left: Math.min(Math.max((x0 + hov * bw + bw / 2) * P, 92), w - 92), bottom: height - sea * P + Math.min(sea - 14, 12 + Math.ceil(list[hov].c / 2) * 2) * P }} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .12 }}><b>{list[hov].c} commit</b><em>{fmt(list[hov].w, { day: 'numeric', month: 'long' })} haftası</em></motion.span>}</AnimatePresence></div>
}
