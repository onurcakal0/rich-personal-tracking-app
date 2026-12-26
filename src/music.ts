import { create } from 'zustand'
import { ask, isMac, platform } from './bridge'
import { useS, toast } from './store'

export type Track = { on: boolean; missing?: boolean; stopped?: boolean; playing: boolean; name: string; artist: string; album: string; art: string; dur: number; pos: number; at: number; vol: number; shuffle: boolean; repeat: boolean; uri: string; noVol?: boolean; device?: string }
export type Lyric = { t: number; s: string }
const off: Track = { on: false, playing: false, name: '', artist: '', album: '', art: '', dur: 0, pos: 0, at: 0, vol: 50, shuffle: false, repeat: false, uri: '' }
export const useMusic = create<{ t: Track; err: string; ly: { uri: string; state: 'load' | 'sync' | 'plain' | 'none' | 'fail'; l: Lyric[] } }>()(() => ({ t: off, err: '', ly: { uri: '', state: 'none', l: [] } }))

/** Phone: the same commands, spoken to Spotify's Web API. */
type Res = { status: number; body: string; wait: number }
let holdUntil = 0
const call = async (method: string, path: string, body?: unknown) => {
  const r = await ask<Res>('spotifyApi', { method, path: '/v1/me/player' + path, ...(body ? { body: JSON.stringify(body) } : {}) })
  if (r.status === 429) { holdUntil = Date.now() + Math.max(30, r.wait) * 1000; throw new Error('Spotify biraz beklememizi istiyor.') }
  const reason = /"reason"\s*:\s*"(\w+)"/.exec(r.body)?.[1]
  if (r.status === 403) throw new Error(/premium/i.test(r.body) ? 'premium' : reason === 'UNKNOWN' || !reason ? 'Spotify bu isteğe izin vermedi.' : 'Bu şarkıda bu işlem yapılamıyor.')
  if (r.status === 404) throw new Error('cihaz')
  if (r.status >= 400) throw new Error('Spotify şu an yanıt vermiyor.')
  return r
}
type Img = { url: string; width: number | null }
type Play = { is_playing: boolean; progress_ms: number | null; shuffle_state: boolean; repeat_state: string; device?: { name: string; volume_percent: number | null; supports_volume?: boolean }; item: null | { name: string; uri: string; duration_ms: number; artists?: { name: string }[]; album?: { name: string; images: Img[] }; show?: { name: string }; images?: Img[] } }
export const readPlay = (p: Play): Partial<Track> => {
  const i = p.item; if (!i) return { on: true, stopped: true }
  const im = i.album?.images ?? i.images ?? []
  return { on: true, playing: p.is_playing, name: i.name, artist: i.artists?.map(a => a.name).join(', ') ?? i.show?.name ?? '', album: i.album?.name ?? i.show?.name ?? '', art: im[0]?.url ?? '', dur: i.duration_ms / 1000, pos: (p.progress_ms ?? 0) / 1000, vol: p.device?.volume_percent ?? 50, noVol: p.device?.supports_volume === false || p.device?.volume_percent == null, device: p.device?.name, shuffle: p.shuffle_state, repeat: p.repeat_state !== 'off', uri: i.uri }
}
async function web(c: string, x: { n?: number; uri?: string }): Promise<Partial<Track>> {
  const { t } = useMusic.getState()
  if (c === 'open') { await ask('openURL', { url: 'https://open.spotify.com' }); return t }
  if (c === 'toggle') await call('PUT', t.playing ? '/pause' : '/play')
  else if (c === 'next' || c === 'prev') await call('POST', c === 'next' ? '/next' : '/previous')
  else if (c === 'seek') await call('PUT', `/seek?position_ms=${Math.max(0, Math.round((x.n ?? 0) * 1000))}`)
  else if (c === 'volume') await call('PUT', `/volume?volume_percent=${Math.round(x.n ?? 50)}`)
  else if (c === 'shuffle') await call('PUT', `/shuffle?state=${x.n === 1}`)
  else if (c === 'repeat') await call('PUT', `/repeat?state=${x.n === 1 ? 'context' : 'off'}`)
  else if (c === 'play' && x.uri) {
    const body = x.uri.startsWith('spotify:track:') ? { uris: [x.uri] } : { context_uri: x.uri }
    try { await call('PUT', '/play', body) } catch (e) {
      if ((e as Error).message !== 'cihaz') throw e
      const d = (JSON.parse((await call('GET', '/devices')).body) as { devices: { id: string | null; type: string }[] }).devices, id = (d.find(q => q.type === 'Smartphone') ?? d[0])?.id
      if (!id) throw e
      await call('PUT', `/play?device_id=${id}`, body)
    }
  }
  /* Spotify needs a moment before the state reflects a command, so show the expected result first. */
  if (c === 'toggle') return { ...t, playing: !t.playing, pos: position(t) }
  if (c === 'seek') return { ...t, pos: x.n ?? 0 }
  if (c === 'volume') return { ...t, vol: x.n ?? t.vol, pos: position(t) }
  if (c === 'shuffle') return { ...t, shuffle: x.n === 1, pos: position(t) }
  if (c === 'repeat') return { ...t, repeat: x.n === 1, pos: position(t) }
  if (c !== 'state') await new Promise(r => setTimeout(r, 500))
  const r = await call('GET', '?additional_types=episode')
  return r.status === 204 || !r.body ? { on: false } : readPlay(JSON.parse(r.body))
}

let busy = 0
export async function cmd(c = 'state', x: { n?: number; uri?: string } = {}) {
  if (c === 'state' && busy) return
  busy++
  try {
    const r = platform === 'ios' ? await web(c, x) : await ask<Partial<Track>>('spotify', { cmd: c, ...x })
    useMusic.setState({ t: { ...off, ...r, at: performance.now() }, err: '' })
    if (r.uri && r.uri !== useMusic.getState().ly.uri) lyrics(useMusic.getState().t)
    if (['next', 'prev', 'play'].includes(c)) setTimeout(() => cmd(), 450)
  } catch (e) { const m = (e as Error).message; if (m === 'cihaz') useMusic.setState({ t: off, err: '' }); else if (c !== 'state' && m !== 'giriş' && m !== 'izin' && useMusic.getState().t.name) toast(m === 'premium' ? 'Spotify, şarkıyı dışarıdan yönetmek için Premium istiyor.' : m); else useMusic.setState({ err: m }) }
  finally { busy-- }
}
export const position = (t: Track) => Math.min(t.dur || 1e9, t.pos + (t.playing ? (performance.now() - t.at) / 1000 : 0))

export const parseLrc = (s: string): Lyric[] => s.split('\n').flatMap(l => {
  const tags = [...l.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)], text = l.replace(/\[[^\]]*\]/g, '').trim()
  return tags.map(m => ({ t: +m[1] * 60 + +m[2], s: text }))
}).sort((a, b) => a.t - b.t)

/** Lyrics come from the open LRCLIB database; only artist, title, album and length are sent. */
async function lyrics(t: Track) {
  const put = (state: 'load' | 'sync' | 'plain' | 'none' | 'fail', l: Lyric[] = []) => { if (state === 'load' || useMusic.getState().ly.uri === t.uri) useMusic.setState({ ly: { uri: t.uri, state, l } }) }
  put('load')
  type R = { syncedLyrics?: string | null; plainLyrics?: string | null; duration?: number }
  const name = t.name.replace(/\s*[-(\[].*(remaster|live|feat|with|version|edit).*$/i, ''), get = async (u: string) => { const r = await fetch('https://lrclib.net/api/' + u); if (r.status === 404) return null; if (!r.ok) throw 0; return r.json() }
  try {
    let r: R | null = await get('get?' + new URLSearchParams({ artist_name: t.artist, track_name: t.name, album_name: t.album, duration: String(Math.round(t.dur)) }))
    if (!r?.syncedLyrics) { const l: R[] = await get('search?' + new URLSearchParams({ artist_name: t.artist, track_name: name })) ?? []; r = l.find(x => x.syncedLyrics && Math.abs((x.duration ?? 0) - t.dur) < 4) ?? r ?? l[0] ?? null }
    if (r?.syncedLyrics) put('sync', parseLrc(r.syncedLyrics))
    else if (r?.plainLyrics) put('plain', r.plainLyrics.split('\n').map(s => ({ t: 0, s })))
    else put('none')
  } catch { put('fail') }
}
export const retryLyrics = () => lyrics(useMusic.getState().t)

if (platform === 'ios') {
  /* Every 5 s while playing, sooner when a song is about to end, every 12 s otherwise. */
  let next = 0
  const tick = () => { const { t, err } = useMusic.getState(), now = Date.now(); if (!useS.getState().music.on || document.hidden || now < next || now < holdUntil || ['giriş', 'premium'].includes(err)) return; const left = t.dur - position(t); next = now + (t.playing ? Math.min(5000, Math.max(1200, left * 1000 + 600)) : 12000); cmd() }
  setInterval(tick, 600); document.addEventListener('visibilitychange', () => { if (!document.hidden) { next = 0; tick() } })
}
/* Polls only after the user connected, so macOS never asks for permission out of the blue. */
if (isMac) {
  let n = 0
  setInterval(() => { n++; if (!useS.getState().music.on || document.hidden || useMusic.getState().err === 'izin') return; const { t } = useMusic.getState(); if (t.on && t.playing ? true : n % 3 === 0) cmd() }, 1200)
}
export const toUri = (s: string) => { const m = s.trim().match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/) ?? s.trim().match(/^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]+)$/); return m ? `spotify:${m[1]}:${m[2]}` : null }
