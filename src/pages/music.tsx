import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Music2, Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Volume2, Mic2, ListMusic, Trash2, Disc3, RotateCw, Copy, ExternalLink } from 'lucide-react'
import { useMusic, cmd, position, toUri, retryLyrics } from '../music'
import { ask, isNative, platform } from '../bridge'
import { useS, mut, act, toast } from '../store'
import { Card, Btn, Empty, Input, soft, spring, useLit } from '../ui'
import { useTick, go } from '../App'
import { clamp } from '../lib/date'

const mmss = (n: number) => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`

const DASH = 'https://developer.spotify.com/dashboard'
/** One-time setup on the phone: Spotify only talks to apps that carry their owner's Client ID. */
function Setup({ again }: { again: boolean }) {
  const [id, setId] = useState(() => localStorage.getItem('spotify-id') ?? ''), [busy, setBusy] = useState(false), clean = id.trim().toLowerCase()
  const go = async () => { setBusy(true); try { await ask('spotifyLogin', { id: clean }); localStorage.setItem('spotify-id', clean); mut(s => { s.music.on = true }); useMusic.setState({ err: '' }); await cmd() } catch (e) { const m = (e as Error).message; if (m !== 'vazgeç') toast(m) } setBusy(false) }
  return <div className="setup"><span className="empty-i"><Disc3 size={24} /></span><h2>{again ? 'Spotify’a yeniden gir' : 'Spotify’ı bağla'}</h2>
    {again ? <p className="sub">Oturumun süresi dolmuş. Client ID’n duruyor, bir kez giriş yapman yeter.</p> : <ol>
      <li><b>Spotify’ın geliştirici sayfasını aç</b>Kendi hesabınla gir. Premium gerekir.<Btn icon={ExternalLink} onClick={() => ask('openURL', { url: DASH })}>Sayfayı aç</Btn></li>
      <li><b>Create app’e bas</b>Ad ve açıklamaya Rich yaz. Redirect URI’ye şunu yapıştır, ekle ve kaydet:<button className="code-c" onClick={() => { ask('copy', { text: 'rich-spotify://callback' }); toast('Kopyalandı') }}><code>rich-spotify://callback</code><Copy size={15} /></button></li>
      <li><b>Client ID’yi kopyala</b>Client secret değil. Buraya yapıştır:</li></ol>}
    <Input value={id} onChange={e => setId(e.target.value)} placeholder="Client ID" aria-label="Spotify Client ID" autoCapitalize="none" autoCorrect="off" spellCheck={false} />
    <Btn kind="solid" icon={Music2} disabled={busy || !/^[0-9a-f]{32}$/.test(clean)} onClick={go}>{busy ? 'Bağlanıyor' : 'Spotify ile giriş yap'}</Btn>
    <p className="note">Şifreni yalnızca Spotify’ın kendi sayfasına yazarsın. Rich onu görmez.</p></div>
}

export function Connect({ small }: { small?: boolean }) {
  const { t, err } = useMusic(), on = useS(s => s.music.on), ios = platform === 'ios', login = ios && (!on || err === 'giriş')
  if (login && !small) return <Setup again={on} />
  const start = () => { mut(s => { s.music.on = true }); useMusic.setState({ err: '' }); cmd() }
  const text = !isNative ? 'Oynatıcı Rich uygulamasında çalışır, tarayıcıda değil.' : login ? 'Spotify’ı bir kez bağla, çalan şarkı ve sözleri burada görünsün.' : t.missing ? 'Bu Mac’te Spotify uygulaması yok.' : err === 'premium' ? 'Spotify, şarkıyı dışarıdan yönetmek için Premium istiyor.' : err === 'izin' ? 'macOS izin vermedi. Sistem Ayarları > Gizlilik ve Güvenlik > Otomasyon içinden Rich’e Spotify iznini aç.' : err ? err : !on ? 'Bağlanınca macOS bir kez izin sorar. Çalan şarkı, kontroller ve sözler burada görünür.' : ios ? 'Şu an bir şey çalmıyor. Spotify’da bir şarkı başlat, sonra buraya dön.' : !t.on ? 'Spotify kapalı.' : 'Şu an bir şey çalmıyor.'
  const b = !isNative || t.missing ? null : login ? <Btn kind="solid" icon={Music2} onClick={() => go('music')}>Bağla</Btn> : !on || err ? <Btn kind="solid" icon={Music2} onClick={start}>{err ? 'Yeniden dene' : 'Spotify’a bağlan'}</Btn> : !t.on ? <Btn kind="solid" icon={Play} onClick={() => { cmd('open'); if (!ios) setTimeout(() => cmd(), 3500) }}>Spotify’ı aç</Btn> : <Btn kind="solid" icon={Play} onClick={() => cmd('toggle')}>Çal</Btn>
  return small ? <><p className="sub">{text}</p>{b && <div className="push">{b}</div>}</> : <Empty icon={Disc3} title="Müziğin burada" text={text}>{b}</Empty>
}

export const Controls = ({ big }: { big?: boolean }) => {
  const t = useMusic(s => s.t)
  return <div className={`ctl ${big ? 'big-ctl' : ''}`}>
    {big && <Btn kind="bare" icon={Shuffle} className={t.shuffle ? 'lit2' : ''} label="Karışık çal" onClick={() => cmd('shuffle', { n: t.shuffle ? 0 : 1 })} />}
    <Btn icon={SkipBack} label="Önceki şarkı" onClick={() => cmd('prev')} />
    <motion.button className="playb" whileTap={{ scale: .88 }} transition={spring} onClick={() => cmd('toggle')} aria-label={t.playing ? 'Duraklat' : 'Çal'}><AnimatePresence mode="wait" initial={false}><motion.span key={String(t.playing)} initial={{ scale: .4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .4, opacity: 0 }} transition={{ duration: .1 }}>{t.playing ? <Pause size={big ? 26 : 19} fill="currentColor" /> : <Play size={big ? 26 : 19} fill="currentColor" />}</motion.span></AnimatePresence></motion.button>
    <Btn icon={SkipForward} label="Sonraki şarkı" onClick={() => cmd('next')} />
    {big && <Btn kind="bare" icon={Repeat} className={t.repeat ? 'lit2' : ''} label="Tekrarla" onClick={() => cmd('repeat', { n: t.repeat ? 0 : 1 })} />}
  </div>
}

export function Seek() {
  const t = useMusic(s => s.t), [d, setD] = useState<number | null>(null)
  useTick(500)
  const p = d ?? position(t)
  return <div className="seek"><input type="range" min={0} max={Math.max(1, Math.floor(t.dur))} value={Math.floor(p)} aria-label="Şarkıda ilerle" style={{ '--v': clamp(p / (t.dur || 1), 0, 1) } as React.CSSProperties} onChange={e => setD(+e.target.value)} onPointerUp={() => { if (d !== null) { cmd('seek', { n: d }); setD(null) } }} onKeyUp={() => { if (d !== null) { cmd('seek', { n: d }); setD(null) } }} /><div><span>{mmss(p)}</span><span>{mmss(t.dur)}</span></div></div>
}

export const Cover = ({ art, size }: { art: string; size?: string }) => <AnimatePresence mode="popLayout" initial={false}><motion.div key={art || 'x'} className="cover" style={{ width: size }} initial={{ opacity: 0, scale: .82, rotate: -5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 1.1 }} transition={soft}>{art ? <img src={art} alt="" /> : <Music2 size={34} />}</motion.div></AnimatePresence>

export function MusicPage() {
  const { t } = useMusic(), links = useS(s => s.music.links), on = useS(s => s.music.on), lit = useLit(), live = on && t.on && !!t.name
  const [url, setUrl] = useState(''), [name, setName] = useState('')
  const add = (e: React.FormEvent) => { e.preventDefault(); const uri = toUri(url); if (!uri) return toast('Bu bir Spotify bağlantısı değil.'); mut(s => { s.music.links.push({ uri, name: name.trim() || 'Listem' }) }); setUrl(''); setName('') }
  /* The phone can only start music on a device Spotify already sees; otherwise open the list in Spotify itself. */
  const play = async (uri: string) => { await cmd('play', { uri }); if (platform === 'ios' && !useMusic.getState().t.on) ask('openURL', { url: uri.replace(/^spotify:(\w+):/, 'https://open.spotify.com/$1/') }) }
  return <div className="page">
    <motion.section ref={lit} className={`card player ${live ? 'live' : ''}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
      {live && t.art && <div className="pl-bg" key={t.art}><img src={t.art} alt="" /></div>}
      {live ? <><div className="pl-l"><Cover art={t.art} />
        <AnimatePresence mode="wait"><motion.div key={t.uri} className="pl-t" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .2 }}><h1>{t.name}</h1><p>{t.artist}</p></motion.div></AnimatePresence>
        <Seek /><Controls big />
        {!t.noVol && <label className="vol"><Volume2 size={16} /><input type="range" min={0} max={100} value={t.vol} aria-label="Ses" style={{ '--v': t.vol / 100 } as React.CSSProperties} onChange={e => { const n = +e.target.value; useMusic.setState({ t: { ...t, vol: n } }) }} onPointerUp={e => cmd('volume', { n: +e.currentTarget.value })} onKeyUp={e => cmd('volume', { n: +e.currentTarget.value })} /></label>}</div><Lyrics /></> : <Connect />}
    </motion.section>
    <Card title="Listelerim" icon={ListMusic} right={platform === 'ios' && on ? <button className="lnk" onClick={async () => { await ask('spotifyForget'); mut(s => { s.music.on = false }); useMusic.setState({ err: '' }) }}>Spotify bağlantısını kes</button> : 'tek dokunuşla çal'} i={2}>
      {links.length > 0 && <div className="mlinks">{links.map(l => <div key={l.uri + l.name}><button onClick={() => isNative && on ? play(l.uri) : toast('Önce Spotify’a bağlan.')}><span className="tile"><Play size={14} fill="currentColor" /></span>{l.name}</button><Btn kind="bare" icon={Trash2} label="Listeyi sil" onClick={() => act('Liste silindi', s => { s.music.links = s.music.links.filter(x => x !== s.music.links.find(y => y.uri === l.uri && y.name === l.name)) })} /></div>)}</div>}
      <form className="own" onSubmit={add}><Input value={name} onChange={e => setName(e.target.value)} placeholder="Adı: Antrenman" aria-label="Liste adı" /><Input value={url} onChange={e => setUrl(e.target.value)} placeholder="Spotify’dan Paylaş > Bağlantıyı kopyala, buraya yapıştır" aria-label="Spotify bağlantısı" style={{ flex: '3 1 280px' }} /><Btn kind="solid" type="submit" disabled={!url}>Ekle</Btn></form>
    </Card>
  </div>
}

function Lyrics() {
  const { t, ly } = useMusic(), box = useRef<HTMLDivElement>(null), ref = useRef<HTMLDivElement>(null), [y, setY] = useState(0), [free, setFree] = useState(false), idle = useRef(0)
  useTick(ly.state === 'sync' && t.playing ? 180 : 1000)
  const p = position(t) + .25, i = ly.state === 'sync' ? ly.l.findLastIndex(x => x.t <= p) : -1
  useLayoutEffect(() => { const el = ref.current?.children[Math.max(0, i)] as HTMLElement | undefined; if (el && box.current && ly.state === 'sync') setY(box.current.clientHeight * .36 - el.offsetTop - el.offsetHeight / 2) }, [i, ly.uri, ly.state])
  useEffect(() => { setFree(false) }, [ly.uri])
  /* scrolling by hand pauses following for a few seconds */
  const wheel = (e: React.WheelEvent) => { if (ly.state !== 'sync') return; const max = box.current!.clientHeight * .36, min = max - (ref.current?.scrollHeight ?? 0); setFree(true); setY(v => clamp(v - e.deltaY, min, max)); clearTimeout(idle.current); idle.current = window.setTimeout(() => setFree(false), 3500) }
  if (ly.state !== 'sync' && ly.state !== 'plain') return <div className="ly none"><Mic2 size={24} /><p>{ly.state === 'load' ? 'Sözler aranıyor' : ly.state === 'fail' ? 'Sözlere ulaşılamadı.' : 'Bu şarkının sözleri bulunamadı.'}</p>{ly.state === 'fail' && <Btn icon={RotateCw} onClick={retryLyrics}>Yeniden dene</Btn>}</div>
  return <div className={`ly ${ly.state}`} ref={box} onWheel={wheel}><motion.div ref={ref} animate={ly.state === 'sync' ? { y } : { y: 0 }} transition={free ? { duration: .1 } : { type: 'spring', stiffness: 90, damping: 20 }}>
    {ly.l.map((l, k) => ly.state === 'sync' ? <button key={k} className={k === i ? 'now' : k < i ? 'past' : ''} onClick={() => cmd('seek', { n: Math.round(l.t) })}>{l.s || '♪'}</button> : <p key={k}>{l.s || '\u00a0'}</p>)}</motion.div></div>
}

export function MusicCard() {
  const { t } = useMusic(), on = useS(s => s.music.on), ly = useMusic(s => s.ly)
  useTick(700)
  const line = ly.state === 'sync' ? ly.l.findLast(x => x.t <= position(t) + .25)?.s : ''
  return <Card className="mus" title="Müzik" icon={Music2} right={<button className="lnk" onClick={() => go('music')}>Sözler</button>}>
    {on && t.on && t.name ? <><div className="mus-b"><Cover art={t.art} size="84px" /><div className="gr"><b>{t.name}</b><small>{t.artist}</small><AnimatePresence mode="wait">{line && <motion.p key={line} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .16 }}>{line}</motion.p>}</AnimatePresence></div></div><Seek /><Controls /></> : <Connect small />}
  </Card>
}
export function MusicChip() {
  const t = useMusic(s => s.t), on = useS(s => s.music.on)
  return <AnimatePresence>{on && t.on && t.playing && t.name && <motion.button className="mchip" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .8 }} onClick={() => go('music')} aria-label={`Çalıyor: ${t.name}`} title={`${t.name}, ${t.artist}`}>{t.art && <img src={t.art} alt="" />}<i /><i /><i /></motion.button>}</AnimatePresence>
}
