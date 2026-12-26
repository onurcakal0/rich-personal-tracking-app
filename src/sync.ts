import { create } from 'zustand'
import { ask, platform } from './bridge'
import { useS, mut, photoIds, emptyDay, beforeSave, applyQuietly, saveNow, beforeQuests, type State } from './store'
import { diff, isItem, listCells, write, type Cells } from './lib/cells'
import { uid } from './lib/date'

/** stamps: when each cell last changed. peers: cells the other device has not confirmed yet. */
type Meta = { dev: string; stamps: Record<string, number>; peers: Record<string, { name: string; at: number; dirty: Record<string, 1>; sent?: { seq: string; cells: Record<string, number> } }>; joined: boolean }
declare global { interface Window { __RICH_SYNC__?: string; __richSync?: (m: string) => Promise<string> } }
const meta: Meta = (() => { try { return { dev: uid(), stamps: {}, peers: {}, joined: false, ...JSON.parse(window.__RICH_SYNC__ ?? '{}') } } catch { return { dev: uid(), stamps: {}, peers: {}, joined: false } } })()
const MAC = 'mac'
/* An older version confirmed missions it could not store. Forget those stamps and compare everything once more. */
if (beforeQuests) { const l = Object.keys(meta.stamps).filter(p => p.startsWith('quests/')); for (const p of l) delete meta.stamps[p]; if (l.length) meta.joined = false }
export const useSync = create<{ paired: boolean; busy: boolean; err: string; at: number; from: string }>()(() => ({ paired: false, busy: false, err: '', at: Math.max(0, ...Object.values(meta.peers).map(p => p.at)), from: Object.values(meta.peers)[0]?.name ?? '' }))

let soon: ReturnType<typeof setTimeout> | undefined
/* Mac side: the phone keeps one question open ("anything new?"); a change answers it at once. */
const waiting = new Map<string, (r: string) => void>()
const wake = () => { for (const [dev, f] of waiting) if (Object.keys(meta.peers[dev]?.dirty ?? {}).length) setTimeout(f, 80, '1') }
/* Runs inside every save, so a change and its stamp reach the disk together. */
beforeSave((prev, next, quiet) => {
  if (!quiet) {
    const now = Date.now(); let any = false
    diff(prev, next, p => { any = true; meta.stamps[p] = Math.max(now, (meta.stamps[p] ?? 0) + 1); for (const x of Object.values(meta.peers)) x.dirty[p] = 1 })
    if (any && platform === 'ios' && useSync.getState().paired) { clearTimeout(soon); soon = setTimeout(() => syncNow(), 200) }
  }
  wake()
  return JSON.stringify(meta)
})

const pick = (s: State, paths: Iterable<string>) => { const all = new Map(listCells(s)), out: Cells = {}; for (const p of paths) out[p] = [meta.stamps[p] ?? 1, all.get(p) ?? null]; return out }
/** Takes the cells that are newer than ours; returns how many were taken. */
function merge(cells: Cells, from: string) {
  const take: [string, unknown][] = []
  for (const [p, [at, v]] of Object.entries(cells)) if (Number.isFinite(at) && at > (meta.stamps[p] ?? 0)) { meta.stamps[p] = at; take.push([p, v]); for (const [id, x] of Object.entries(meta.peers)) if (id === from) delete x.dirty[p]; else x.dirty[p] = 1 }
  if (take.length) applyQuietly(d => write(d, take, () => structuredClone(emptyDay)))
  return take.length
}
const settle = (dirty: Record<string, 1>, sent: Record<string, number>) => { for (const p in sent) if ((meta.stamps[p] ?? 1) === sent[p]) delete dirty[p] }
const stampsOf = (c: Cells) => Object.fromEntries(Object.entries(c).map(([p, [t]]) => [p, t]))

/* Mac side: answers one request. A reply counts as delivered only when the next request confirms it. */
type Req = { t: 'sync'; dev: string; name: string; full: boolean; ack?: string; cells: Cells }
type Res = { seq: string; full: boolean; cells: Cells }
type Wait = { t: 'wait'; dev: string; ack?: string }
export async function answer(msg: string): Promise<string> {
  const q: Req | Wait = JSON.parse(msg)
  if (q.t === 'wait') {
    const p = meta.peers[q.dev]; if (!p) return '1'
    if (p.sent && p.sent.seq === q.ack) { settle(p.dirty, p.sent.cells); p.sent = undefined }
    p.at = Date.now(); useSync.setState({ at: p.at, from: p.name })
    if (Object.keys(p.dirty).length) return '1'
    waiting.get(q.dev)?.('0')
    return new Promise(ok => { const end = (r: string) => { clearTimeout(t); if (waiting.get(q.dev) === end) waiting.delete(q.dev); ok(r) }, t = setTimeout(end, 25000, '0'); waiting.set(q.dev, end) })
  }
  const r = q, known = meta.peers[r.dev], p = meta.peers[r.dev] ??= { name: r.name, at: 0, dirty: {} }
  if (p.sent && p.sent.seq === r.ack) settle(p.dirty, p.sent.cells)
  p.sent = undefined; p.name = r.name; p.at = Date.now()
  merge(r.cells, r.dev)
  const full = r.full || !known, s = useS.getState()
  if (full) for (const [q] of listCells(s)) meta.stamps[q] ??= 1
  const cells = pick(s, full ? new Set([...listCells(s).map(x => x[0]), ...Object.keys(meta.stamps)]) : Object.keys(p.dirty)), seq = uid()
  p.sent = { seq, cells: stampsOf(cells) }
  saveNow(); useSync.setState({ at: p.at, from: p.name })
  return JSON.stringify({ seq, full, cells } satisfies Res)
}
if (platform === 'mac') window.__richSync = answer

/* iPhone side of the open question. A newer loop retires the older one, e.g. after the app was in the background. */
let loop = 0
async function listen() {
  const me = ++loop
  while (me === loop && !document.hidden && useSync.getState().paired) {
    try {
      if (!meta.joined || useSync.getState().err) { await syncNow(); if (useSync.getState().err) throw 0 }
      const r = await ask<string>('syncCall', { msg: JSON.stringify({ t: 'wait', dev: meta.dev, ack: meta.peers[MAC]?.sent?.seq } satisfies Wait) })
      if (me !== loop) return
      useSync.setState({ at: Date.now() }); if (r === '1') await syncNow()
    } catch { if (me !== loop) return; await new Promise(ok => setTimeout(ok, 4000)); if (me === loop && !document.hidden) await syncNow() }
  }
}

let again = false
/* iPhone side. First time: untouched starter content gives way to what the Mac has. */
export async function syncNow(): Promise<void> {
  if (platform !== 'ios' || !useSync.getState().paired) return
  if (useSync.getState().busy) { again = true; return }
  useSync.setState({ busy: true })
  try {
    const p = meta.peers[MAC] ??= { name: 'Mac', at: 0, dirty: {} }, first = !meta.joined
    const cells = pick(useS.getState(), first ? Object.keys(meta.stamps) : Object.keys(p.dirty)), sent = stampsOf(cells)
    const r: Res = JSON.parse(await ask<string>('syncCall', { msg: JSON.stringify({ t: 'sync', dev: meta.dev, name: 'iPhone', full: first, ack: p.sent?.seq, cells } satisfies Req) }))
    settle(p.dirty, sent)
    if (first) { const starters = listCells(useS.getState()).filter(([q]) => isItem(q) && !meta.stamps[q] && !r.cells[q]).map(([q]) => [q, null] as [string, unknown]); if (starters.length) applyQuietly(d => write(d, starters, () => structuredClone(emptyDay))) }
    merge(r.cells, MAC)
    p.sent = { seq: r.seq, cells: {} }; p.at = Date.now(); meta.joined = true; saveNow(); if (first) dropTwins()
    await photos()
    useSync.setState({ at: p.at, err: '', from: 'Mac' })
  } catch (e) { useSync.setState({ err: (e as Error).message }) }
  useSync.setState({ busy: false })
  if (again) { again = false; return syncNow() }
}

let lastPhotos = ''
async function photos() {
  const want = photoIds(useS.getState()), key = want.join(); if (!want.length || key === lastPhotos) return
  const call = async <T,>(m: object) => (JSON.parse(await ask<string>('syncCall', { msg: JSON.stringify(m) }) || '{}') as { r?: T }).r
  const mine = new Set(await ask<string[]>('photoList')), theirs = new Set(await call<string[]>({ t: 'list' }) ?? [])
  let got = false
  for (const id of want) {
    if (!mine.has(id) && theirs.has(id)) { const data = await call<string>({ t: 'get', id }); if (data) { await ask('photoSave', { id, data }); got = true } }
    else if (mine.has(id) && !theirs.has(id)) await call({ t: 'put', id, data: await ask<string>('photoRead', { id }) })
  }
  lastPhotos = key; if (got) dispatchEvent(new Event('rich-photos'))
}

/** Both devices start with the same areas; after pairing an untouched twin is just noise. Runs at start only and picks the same one everywhere. */
export function dropTwins() {
  const l = useS.getState().areas, key = (t: string) => t.trim().toLocaleLowerCase('tr')
  const gone = l.filter(a => !a.goals.length && a.title !== 'Yeni alan' && l.some(b => b !== a && key(b.title) === key(a.title) && (b.goals.length > 0 || b.id < a.id))).map(a => a.id)
  if (gone.length) mut(s => { s.areas = s.areas.filter(a => !gone.includes(a.id)) })
}
export async function joinMac() { meta.joined = false; meta.peers = {}; useSync.setState({ paired: true, err: '' }); await syncNow(); listen() }
export async function leave() { await ask(platform === 'ios' ? 'syncForget' : 'pairStop'); meta.peers = {}; meta.joined = false; saveNow(); useSync.setState({ paired: false, err: '', at: 0 }) }

if (platform !== 'web' && location.hash !== '#weekly') ask<{ paired: boolean }>('syncInfo').then(r => {
  useSync.setState({ paired: r.paired }); if (r.paired) dropTwins()
  if (platform !== 'ios') return
  if (r.paired) meta.joined ? syncNow().then(listen) : joinMac()
  addEventListener('rich-paired', () => joinMac())
  document.addEventListener('visibilitychange', () => { if (document.hidden) loop++; else syncNow().then(listen) })
  setInterval(() => { if (!document.hidden) syncNow() }, 60000)
}, () => {})
