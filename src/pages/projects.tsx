import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, Reorder } from 'motion/react'
import { FolderGit2, GitCommitHorizontal, Flame, Clock3, ArrowLeft, ExternalLink, ListTodo, Puzzle, Target, NotebookPen, Plus, Trash2, Radio, RefreshCw, Settings2, Grid3x3, ChevronRight, X, CalendarClock, type LucideIcon } from 'lucide-react'
import { useS, mut, act, toast } from '../store'
import { useGit, loadGit, user, perDay, stats, type Commit } from '../git'
import { STATUS, type PItem, type Project, type Status } from '../lib/projects'
import { City } from '../city'
import { ask, isNative } from '../bridge'
import { Card, Btn, Seg, Check, Adder, Num, Ring, Bar, Sheet, Field, Input, Grow, Title, SaveBtn, soft, spring } from '../ui'
import { useTick } from '../App'
import { useNarrow } from './week'
import { addDays, diffDays, dow, fmt, nf, relDay, today, uid } from '../lib/date'

export const openURL = (url: string) => { const u = /^https?:\/\//.test(url) ? url.replace(/^http:/, 'https:') : 'https://' + url; if (isNative) ask('openURL', { url: u }).catch(e => toast((e as Error).message)); else window.open(u, '_blank', 'noopener') }
const ago = (t: number) => { const s = (Date.now() - t) / 1000; return s < 3600 ? `${Math.max(1, Math.round(s / 60))} dk önce` : s < 86400 ? `${Math.round(s / 3600)} saat önce` : relDay(new Date(t - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)) }
export const Logo2 = ({ p, size = 46 }: { p: Project; size?: number }) => <span className="plogo" style={{ width: size, height: size, fontSize: size * .42 }}>{p.logo ? <img src={`./projects/${p.logo}`} alt="" /> : p.name[0]?.toLocaleUpperCase('tr')}</span>
const items = (l: PItem[], id: string, k?: PItem['kind']) => l.filter(x => x.project === id && (!k || x.kind === k)), openOf = (l: PItem[], id: string) => l.filter(x => x.project === id && !x.done && x.kind !== 'note').length
const progress = (l: PItem[]) => { const q = l.filter(x => x.kind !== 'note'); return q.length ? q.filter(x => x.done).length / q.length : 0 }

export function Projects() {
  const [id, setId] = useState<string | null>(() => { const x = sessionStorage.getItem('project'); sessionStorage.removeItem('project'); return x }), p = useS(s => s.projects.find(x => x.id === id))
  useEffect(() => { const f = (e: Event) => { sessionStorage.removeItem('project'); setId((e as CustomEvent).detail) }; addEventListener('rich-project', f); return () => removeEventListener('rich-project', f) }, [])
  useEffect(() => { scrollTo(0, 0) }, [id])
  return <AnimatePresence mode="wait">{p ? <motion.div key={p.id} initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .97 }} transition={{ duration: .18 }}><Detail p={p} back={() => setId(null)} /></motion.div> : <motion.div key="all" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: .16 }}><All open={setId} /></motion.div>}</AnimatePresence>
}

/** One honest sentence, picked by what the numbers say. */
export const cheer = (s: ReturnType<typeof stats>) => s.today && s.streak > 1 && s.streak >= s.best ? `${s.streak} gün üst üste, en uzun serin bu.` : s.today ? `Bugün ${s.today} commit. ${s.streak > 1 ? `Serin ${s.streak} gün, rekora ${s.best - s.streak} gün.` : 'Seri yeniden başladı.'}` : s.streak > 1 ? `${s.streak} günlük serin var. Bugün bir commit onu korur.` : s.week > s.last && s.last ? `Bu hafta geçen haftayı ${s.week - s.last} commit geçtin.` : s.last > s.week ? `Geçen haftayı yakalamak için ${s.last - s.week + 1} commit yeter.` : 'Bir commit, bir pencere daha.'

function All({ open }: { open: (id: string) => void }) {
  const g = useGit(), ps = useS(s => s.projects), pi = useS(s => s.pitems), phone = useNarrow(720), [repo, setRepo] = useState(''), [add, setAdd] = useState(false), [sort, setSort] = useState(false), me = useS(s => s.profile.github), [acc, setAcc] = useState(false), [gh, setGh] = useState(me)
  const link = () => { mut(s => { s.profile.github = gh.trim() }); setAcc(false); loadGit(true) }
  useTick(30000)
  const all = useMemo(() => perDay(g), [g.commits, g.graph]), n = useMemo(() => repo ? perDay(g, repo) : all, [repo, all]), s = useMemo(() => stats(all), [all]), repos = Object.entries(g.commits.reduce<Record<string, number>>((a, c) => { a[c.repo] = (a[c.repo] ?? 0) + 1; return a }, {})).sort((a, b) => b[1] - a[1])
  const list = repo ? g.commits.filter(c => c.repo === repo) : g.commits, name = (r: string) => ps.find(p => p.repo === r)?.name ?? r
  const nw = (nm: string) => { const id = uid(); mut(s => { s.projects.push({ id, name: nm, repo: '', logo: '', status: 'Fikir', role: '', lead: '', due: null, links: [] }) }); setAdd(false); open(id) }
  return <div className="page"><div className="ph"><Title>Projeler</Title><div className="acts"><span className={`livep ${g.live ? '' : 'offl'}`}><i />{g.busy ? 'GitHub’a bakılıyor' : g.at ? `${g.live ? 'canlı' : 'kayıtlı'}, ${ago(g.at)}` : ''}</span><Btn icon={GitCommitHorizontal} onClick={() => { setGh(me); setAcc(true) }}>{me || 'GitHub’ı bağla'}</Btn><Btn icon={RefreshCw} label="Yenile" disabled={g.busy} onClick={() => loadGit(true)} /><Btn kind="solid" icon={Plus} onClick={() => setAdd(true)}>Proje</Btn></div></div>
    <Card className="cityc"><City n={n} height={phone ? 230 : 300} /><div className="city-t"><div><b className="big"><Num v={s.week} /></b><small>bu hafta</small></div><div><b className="big"><Num v={s.streak} /><Flame size={20} /></b><small>günlük seri</small></div><div><b className="big"><Num v={s.total} /></b><small>son 53 hafta</small></div><div><b className="big"><Num v={s.active} /></b><small>aktif gün</small></div></div><p className="city-m">{!me ? 'GitHub kullanıcı adını yaz, commit’lerin bu şehrin ışıklarını yaksın.' : g.err || (g.commits.length || s.total ? cheer(s) : g.busy ? 'Commit’lerin yükleniyor.' : 'Son bir yılda herkese açık commit bulunamadı.')}</p></Card>
    <div className="pgrid-h"><h2>Projelerim</h2>{ps.length > 1 && <button className="lnk" onClick={() => setSort(!sort)}>{sort ? 'Bitti' : 'Sırala'}</button>}</div>
    {sort ? <Reorder.Group axis="y" values={ps} onReorder={v => mut(s => { s.projects = v })} className="psort">{ps.map(p => <Reorder.Item key={p.id} value={p} whileDrag={{ scale: 1.02 }}><Logo2 p={p} size={34} /><b className="gr">{p.name}</b><span className="grab">⋮⋮</span></Reorder.Item>)}</Reorder.Group> : <div className="pgrid">{ps.map((p, i) => <PCard key={p.id} p={p} i={i} l={items(pi, p.id)} c={g.commits.filter(c => p.repo && c.repo === p.repo)} on={() => open(p.id)} />)}{!ps.length && <p className="sub">Henüz proje yok. Sağ üstteki “Proje” düğmesiyle ilkini ekle.</p>}</div>}
    <div className="bento">
      <Card className="s7" title="Commit geçmişim, canlı" icon={Radio} right={`${nf(Object.values(n).reduce((a, b) => a + b, 0))} commit`} i={2}><div className="chips"><button className={`chip ${repo ? '' : 'on'}`} onClick={() => setRepo('')}>Tümü</button>{repos.map(([r, c]) => <button key={r} className={`chip ${r === repo ? 'on' : ''}`} onClick={() => setRepo(r === repo ? '' : r)}>{name(r)} {c}</button>)}</div><Commits l={list} max={7} name={name} /></Card>
      <div className="s5 stack"><Card title="Saatlere göre" icon={Clock3} right={`gece payı %${list.length ? Math.round(list.filter(c => c.h >= 22 || c.h < 4).length / list.length * 100) : 0}`} i={3}><Hours l={list} /></Card>
        <Card title="Rekorların" icon={Flame} i={4}><div className="lv-3 two3"><div><b className="big"><Num v={s.best} /></b><small>gün, en uzun seri</small></div><div><b className="big"><Num v={s.topN} /></b><small>{s.top ? `en yoğun gün, ${fmt(s.top, { day: 'numeric', month: 'short' })}` : 'en yoğun gün'}</small></div><div><b className="big"><Num v={s.last} /></b><small>geçen hafta</small></div></div></Card></div>
      <Green cls="s12" i={5} />
      <Card className="s12" title="Son bir yıl, bütün commit’lerin" icon={Grid3x3} i={6}><Year n={n} /></Card></div>
    <Sheet open={acc} onClose={() => setAcc(false)} title="GitHub hesabın"><form className="form" onSubmit={e => { e.preventDefault(); link() }}><Field label="Kullanıcı adı"><Input data-first value={gh} onChange={e => setGh(e.target.value)} placeholder="kullanici-adi" autoCapitalize="none" autoCorrect="off" spellCheck={false} /></Field><p className="sub">Yalnızca herkese açık veriler okunur, giriş gerekmez. Boş bırakırsan hiçbir istek gönderilmez.</p><Btn kind="solid" type="submit">Kaydet</Btn></form></Sheet>
    <Sheet open={add} onClose={() => setAdd(false)} title="Yeni proje"><Adder placeholder="Projenin adı" onAdd={nw} /><p className="sub">Durumunu, bağlantılarını ve GitHub deposunu sonra eklersin.</p></Sheet></div>
}

/** The 2027 promise, counted by GitHub's own graph: a square is green only when GitHub counted something that day. */
export function Green({ i, cls = '' }: { i?: number; cls?: string }) {
  const g = useGit(), t = today(), start = '2027-01-01', before = t < start, on = (d: string) => (g.graph[d] ?? 0) > 0, s0 = addDays(start, -dow(start)), [h, setH] = useState<string | null>(null)
  const all = Array.from({ length: 371 }, (_, k) => addDays(s0, k)).filter(d => d <= '2027-12-31'), past = all.filter(d => d >= start && d <= t), ok = past.filter(on).length, miss = past.filter(d => d < t && !on(d)).length, mx = Math.max(4, ...Object.values(g.graph))
  /* commits that exist but were not counted: nearly always a git e-mail GitHub does not know */
  const mine = useMemo(() => new Set(g.commits.map(c => c.d)), [g.commits]), lost = Array.from({ length: 14 }, (_, k) => addDays(t, -k - 2)).filter(d => mine.has(d) && !on(d)).length
  return <Card className={`green ${cls}`} title="2027, her gün yeşil" icon={Target} right={before ? `${diffDays(t, start)} gün sonra` : `${ok}/365`} i={i}>
    <div className={`gnow ${on(t) ? 'ok' : ''}`}><i /><div className="gr"><b>{on(t) ? 'Bugün yeşil' : 'Bugün henüz yeşil değil'}</b><small>{on(t) ? `GitHub ${g.graph[t]} katkı saydı.` : mine.has(t) ? 'Commit’in var, GitHub grafiği birkaç saat geç güncellenebilir.' : 'Bir commit, açık yeşil için yeter.'}</small></div></div>
    <div className="heatw"><div className="heat gheat" onPointerLeave={() => setH(null)}>{all.map(d => <i key={d} data-out={d < start ? '' : undefined} data-on={on(d) || undefined} className={`${d === t ? 'now' : ''} ${d >= start && d < t && !on(d) ? 'miss' : ''}`} style={on(d) ? { '--p': Math.min(1, .3 + g.graph[d] / mx * .7) } as React.CSSProperties : undefined} onPointerEnter={() => setH(d)} />)}</div></div>
    <p className="sub">{h && h >= start ? <><b>{fmt(h, { day: 'numeric', month: 'long' })}</b>: {h > t ? 'sırada' : on(h) ? `${g.graph[h]} katkı` : 'boş'}</> : before ? '1 Ocak’ta ilk kare açılır. 365 kare seni bekliyor.' : miss ? `${miss} gün boş kaldı. Kalan ${365 - past.length} gün hâlâ senin.` : 'Zincir kırılmadı.'}</p>
    {lost > 0 && <p className="warnb"><b>Son iki haftada commit attığın {lost} gün GitHub’da yeşil değil.</b> Commit’teki e-posta hesabına bağlı olmayabilir. Terminalde git e-postanı GitHub’daki adresinle aynı yap.</p>}</Card>
}

function PCard({ p, l, c, on, i }: { p: Project; l: PItem[]; c: Commit[]; on: () => void; i: number }) {
  const o = l.filter(x => !x.done), k = (q: PItem['kind']) => o.filter(x => x.kind === q).length, n = perDay({ commits: c, graph: {} }), t = today(), bars = Array.from({ length: 14 }, (_, j) => n[addDays(t, j - 13)] ?? 0), mx = Math.max(3, ...bars), left = p.due ? diffDays(t, p.due) : null
  const sub = [k('todo') && `${k('todo')} iş`, k('gap') && `${k('gap')} eksik`, k('goal') && `${k('goal')} hedef`].filter(Boolean).join(', ')
  return <motion.button className="pcard" onClick={on} initial={{ opacity: 0, y: 24, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...soft, delay: .05 + i * .04 }} whileHover={{ y: -4 }} whileTap={{ scale: .97 }}>
    <span className="pc-h"><Logo2 p={p} /><span className="gr"><b>{p.name}</b><small className="st" data-s={p.status}><i />{p.status}</small></span>{l.some(x => x.kind !== 'note') && <Ring pct={progress(l)} size={42} w={4}><small>{Math.round(progress(l) * 100)}</small></Ring>}</span>
    <span className="pc-l">{p.lead || 'Bir cümleyle anlat, kendine hatırlat.'}</span>
    <span className="pc-f"><span className="spark" aria-hidden>{bars.map((v, j) => <i key={j} style={{ height: `${v ? 22 + v / mx * 78 : 8}%` }} className={v ? 'on' : ''} />)}</span><small>{c.length ? `${c.length} commit, ${ago(c[0].at)}` : p.repo ? 'commit yok' : 'depo bağlı değil'}</small></span>
    <span className="pc-o">{left !== null && <em className={left < 0 ? 'late' : ''}><CalendarClock size={13} />{left < 0 ? `${-left} gün geçti` : left === 0 ? 'bugün' : `${left} gün`}</em>}<em>{sub || 'açık iş yok'}</em><ChevronRight size={15} /></span></motion.button>
}

export function Commits({ l, max, name }: { l: Commit[]; max: number; name?: (r: string) => string }) {
  const [n, setN] = useState(max); useEffect(() => setN(max), [l[0]?.repo, max])
  if (!l.length) return <p className="sub">Henüz commit görünmüyor.</p>
  return <><ul className="coms">{l.slice(0, n).map((c, i) => <motion.li key={c.sha + c.repo} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ ...spring, delay: Math.min(i, 8) * .025 }}><i /><button className="gr" onClick={() => c.m && openURL(`https://github.com/${user()}/${c.repo}/commit/${c.sha}`)}><b>{c.m || 'Özel çalışma'}</b><small>{name ? `${name(c.repo)}, ` : ''}{ago(c.at)}</small></button></motion.li>)}</ul>{l.length > n && <button className="lnk" onClick={() => setN(n + 15)}>{l.length - n} commit daha</button>}</>
}
function Hours({ l }: { l: Commit[] }) {
  const h = Array.from({ length: 24 }, (_, i) => l.filter(c => c.h === i).length), mx = Math.max(1, ...h), top = h.indexOf(mx)
  return <><div className="hours" role="img" aria-label={`En çok ${top}:00 civarında`}>{h.map((v, i) => <span key={i} title={`${String(i).padStart(2, '0')}:00, ${v} commit`}><motion.i initial={{ height: 0 }} animate={{ height: `${Math.max(3, v / mx * 100)}%` }} transition={{ ...soft, delay: i * .012 }} className={i >= 22 || i < 4 ? 'nt' : ''} /></span>)}</div><div className="hours-l"><small>00:00</small><small>06:00</small><small>12:00</small><small>18:00</small><small>23:00</small></div>{l.length > 0 && <p className="sub">En verimli saatin <b>{String(top).padStart(2, '0')}:00</b>.</p>}</>
}
function Year({ n }: { n: Record<string, number> }) {
  const t = today(), s = addDays(t, -dow(t) - 52 * 7), [h, setH] = useState<string | null>(null), ref = (el: HTMLDivElement | null) => { if (el && !el.dataset.s) { el.dataset.s = '1'; el.scrollLeft = 9999 } }
  return <><div className="heatw" ref={ref}><div className="heat" onPointerLeave={() => setH(null)}>{Array.from({ length: 371 }, (_, i) => addDays(s, i)).map(d => <i key={d} className={d === t ? 'now' : d > t ? 'fut' : ''} data-on={n[d] ? '' : undefined} style={n[d] ? { '--p': Math.min(1, .12 + n[d] / 12) } as React.CSSProperties : undefined} onPointerEnter={() => setH(d)} />)}</div></div><p className="sub">{h ? <><b>{fmt(h, { day: 'numeric', month: 'long', weekday: 'long' })}</b>: {n[h] ? `${n[h]} commit` : 'commit yok'}</> : 'Bir güne dokun.'}</p></>
}

const KINDS: { k: PItem['kind']; l: string; i: LucideIcon; ph: string; e: string }[] = [{ k: 'todo', l: 'Yapılacaklar', i: ListTodo, ph: 'Yapılacak ekle, ! ile öne al', e: 'Sıradaki işi yaz.' }, { k: 'gap', l: 'Eksikler', i: Puzzle, ph: 'Eksik olan ne?', e: 'Aklına takılan eksikleri buraya bırak.' }, { k: 'goal', l: 'Hedefler', i: Target, ph: 'Bu projede nereye varmak istiyorsun?', e: 'Ulaşınca 60 XP.' }]
function Detail({ p, back }: { p: Project; back: () => void }) {
  const all = useS(s => s.pitems), g = useGit(), l = useMemo(() => items(all, p.id), [all, p.id]), c = useMemo(() => g.commits.filter(x => p.repo && x.repo === p.repo), [g.commits, p.repo]), s = useMemo(() => stats(perDay({ commits: c, graph: {} })), [c]), [set, setSet] = useState(false), [note, setNote] = useState<string | null>(null), t = today()
  const ed = (fn: (x: Project) => void) => mut(s => { const x = s.projects.find(y => y.id === p.id); if (x) fn(x) }), put = (kind: PItem['kind'], raw: string, body = '') => { const pr = (raw.match(/!+/)?.[0].length ?? 0), id = uid(); mut(s => { s.pitems.unshift({ id, project: p.id, kind, t: raw.replace(/\s*!+/g, '').trim() || raw, done: false, prio: Math.min(2, pr), body, made: t }) }); return id }
  const notes = l.filter(x => x.kind === 'note'), cur = notes.find(x => x.id === note)
  return <div className="page"><div className="ph pd-h"><Btn icon={ArrowLeft} label="Bütün projeler" onClick={back} /><Logo2 p={p} size={52} /><div className="gr"><h1>{p.name}</h1><small className="st" data-s={p.status}><i />{p.status}{p.role && `, ${p.role}`}</small></div><Btn icon={Settings2} label="Projeyi düzenle" onClick={() => setSet(true)} /></div>
    <div className="bento">
      <Card className="s8 pd-m"><p className="cue">{p.lead || 'Bu projeyi tek cümleyle anlat.'}</p>{p.links.length > 0 && <div className="chips">{p.links.map(k => <button key={k.t + k.u} className="chip" onClick={() => openURL(k.u)}><ExternalLink size={13} />{k.t}</button>)}</div>}
        <div><Bar pct={progress(l)} h={12} /><div className="pd-p"><span>{l.filter(x => x.kind !== 'note' && x.done).length}/{l.filter(x => x.kind !== 'note').length} tamam</span>{p.due && <span className={p.due < t ? 'late' : ''}>{p.due < t ? 'Tarihi geçti' : `Bitiş ${relDay(p.due)}, ${diffDays(t, p.due)} gün`}</span>}</div></div>
        <Seg id={'ps' + p.id} wrap value={p.status} onChange={v => ed(x => { x.status = v })} items={STATUS} /></Card>
      <Card className="s4" title="Commit" icon={GitCommitHorizontal} i={1}>{p.repo ? <><div className="lv-3 two2"><div><b className="big"><Num v={c.length} /></b><small>toplam</small></div><div><b className="big"><Num v={s.week} /></b><small>bu hafta</small></div></div><p className="sub">{c.length ? <>Son commit <b>{ago(c[0].at)}</b>.</> : 'Bu depoda commit görünmüyor.'}</p></> : <><p className="sub">GitHub deposunun adını ekle, commit’leri burada görünsün.</p><Btn onClick={() => setSet(true)}>Depo ekle</Btn></>}</Card>
      {KINDS.map((k, i) => { const q = l.filter(x => x.kind === k.k).sort((a, b) => +a.done - +b.done || b.prio - a.prio); return <Card key={k.k} className="s4 pk" title={k.l} icon={k.i} right={q.length ? `${q.filter(x => x.done).length}/${q.length}` : undefined} i={2 + i}><Adder placeholder={k.ph} onAdd={v => put(k.k, v)} /><ul className="rows"><AnimatePresence initial={false} mode="popLayout">{q.map(x => <Item key={x.id} x={x} />)}</AnimatePresence>{!q.length && <li className="hint">{k.e}</li>}</ul></Card> })}
      <Card className="s7" title="Notlar" icon={NotebookPen} right={<button className="lnk" onClick={() => setNote(put('note', 'Yeni not'))}>Yeni not</button>} i={5}>{notes.length ? <div className="ens">{notes.map(x => <button key={x.id} onClick={() => setNote(x.id)}><b>{x.t}</b><p>{x.body || 'Boş not'}</p><small>{relDay(x.made)}</small></button>)}</div> : <p className="sub">Kararlar, fikirler, şifresiz bilgiler. Şifre ve gizli anahtarları buraya yazma.</p>}</Card>
      <Card className="s5" title="Son commit’ler" icon={Radio} i={6}><Commits l={c} max={5} /></Card></div>
    <Sheet open={!!cur} onClose={() => setNote(null)} title="Not" wide>{cur && <div className="form"><Input className="lg" value={cur.t} aria-label="Not başlığı" onChange={e => mut(s => { s.pitems.find(x => x.id === cur.id)!.t = e.target.value })} /><Grow className="in pnote" value={cur.body} placeholder="Yaz" aria-label="Not metni" onChange={e => mut(s => { s.pitems.find(x => x.id === cur.id)!.body = e.target.value })} /><div className="acts"><SaveBtn onDone={() => setNote(null)} /><Btn icon={Trash2} onClick={() => { setNote(null); act('Not silindi', s => { s.pitems = s.pitems.filter(x => x.id !== cur.id) }) }}>Sil</Btn></div></div>}</Sheet>
    <Edit p={p} open={set} onClose={() => setSet(false)} onDelete={() => { setSet(false); back(); act(`${p.name} silindi`, s => { s.projects = s.projects.filter(x => x.id !== p.id); s.pitems = s.pitems.filter(x => x.project !== p.id) }) }} /></div>
}
function Item({ x }: { x: PItem }) {
  const [ed, setEd] = useState(false), ch = (fn: (y: PItem) => void) => mut(s => { const y = s.pitems.find(z => z.id === x.id); if (y) fn(y) })
  return <motion.li layout="position" className={x.done ? 'off' : ''} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24 }}><Check on={x.done} label={x.t} onClick={() => ch(y => { y.done = !y.done; y.at = y.done ? today() : undefined })} />
    {ed ? <input className="in gr" autoFocus value={x.t} aria-label="Düzenle" onChange={e => ch(y => { y.t = e.target.value })} onBlur={() => setEd(false)} onKeyDown={e => e.key === 'Enter' && setEd(false)} /> : <button className="gr tx" onClick={() => setEd(true)}>{x.t}</button>}
    <button className="prb" aria-label={`Öncelik ${x.prio}`} onClick={() => ch(y => { y.prio = (y.prio + 1) % 3 })}><i className="prio" data-p={x.prio} /></button><Btn kind="bare" icon={X} label="Sil" onClick={() => act('Silindi', s => { s.pitems = s.pitems.filter(y => y.id !== x.id) })} /></motion.li>
}
function Edit({ p, open, onClose, onDelete }: { p: Project; open: boolean; onClose: () => void; onDelete: () => void }) {
  const ed = (fn: (x: Project) => void) => mut(s => { const x = s.projects.find(y => y.id === p.id); if (x) fn(x) }), repos = [...new Set(useGit(g => g.commits).map(c => c.repo))], [t, setT] = useState(''), [u, setU] = useState('')
  return <Sheet open={open} onClose={onClose} title="Projeyi düzenle"><div className="form"><Input className="lg" value={p.name} aria-label="Proje adı" onChange={e => ed(x => { x.name = e.target.value })} /><Field label="Tek cümle"><Grow className="in" value={p.lead} onChange={e => ed(x => { x.lead = e.target.value })} /></Field><div className="two"><Field label="Rolün"><Input value={p.role} onChange={e => ed(x => { x.role = e.target.value })} /></Field><Field label="Bitiş tarihi"><Input type="date" value={p.due ?? ''} onChange={e => ed(x => { x.due = e.target.value || null })} /></Field></div>
    <Field label="GitHub deposu"><Input value={p.repo} list="repos" placeholder="depo-adi" autoCapitalize="none" onChange={e => ed(x => { x.repo = e.target.value.trim().replace(/^.*github\.com\/[^/]+\//, '').replace(/\/$/, '') })} /></Field><datalist id="repos">{repos.map(r => <option key={r} value={r} />)}</datalist>
    <Field label="Bağlantılar"><ul className="rows">{p.links.map((k, i) => <li key={i}><span className="gr">{k.t}<small>{k.u}</small></span><Btn kind="bare" icon={Trash2} label="Bağlantıyı sil" onClick={() => ed(x => { x.links.splice(i, 1) })} /></li>)}</ul></Field><form className="own" onSubmit={e => { e.preventDefault(); if (u.trim()) { ed(x => { x.links.push({ t: t.trim() || u.replace(/^https?:\/\//, '').split('/')[0], u: /^https?:/.test(u) ? u.trim() : 'https://' + u.trim() }) }); setT(''); setU('') } }}><Input value={t} onChange={e => setT(e.target.value)} placeholder="Adı" aria-label="Bağlantı adı" /><Input value={u} onChange={e => setU(e.target.value)} placeholder="site.com" aria-label="Adres" autoCapitalize="none" /><Btn type="submit" disabled={!u.trim()}>Ekle</Btn></form>
    <div className="acts"><SaveBtn onDone={onClose} /><Btn icon={Trash2} onClick={onDelete}>Projeyi sil</Btn></div></div></Sheet>
}

export const goProject = (id: string) => { sessionStorage.setItem('project', id); if (location.hash === '#projects') dispatchEvent(new CustomEvent('rich-project', { detail: id })); else location.hash = 'projects' }
export function GitCard() {
  const g = useGit(), n = useMemo(() => perDay(g), [g.commits, g.graph]), s = useMemo(() => stats(n), [n])
  return <Card className="gitc" title="Commit şehrim" icon={GitCommitHorizontal} right={<button className="lnk" onClick={() => { location.hash = 'projects' }}>{s.today ? `bugün ${s.today}` : 'Projeler'}</button>}><City n={n} height={150} /><p className="sub">{g.commits.length ? cheer(s) : g.err || 'Commit’lerin yükleniyor.'}</p></Card>
}
export function ProjectsCard() {
  const ps = useS(s => s.projects), pi = useS(s => s.pitems), l = [...ps].map(p => ({ p, n: openOf(pi, p.id) })).sort((a, b) => b.n - a.n).slice(0, 5)
  return <Card title="Projelerim" icon={FolderGit2} right={<button className="lnk" onClick={() => { location.hash = 'projects' }}>Hepsi</button>}><ul className="rows">{l.map(({ p, n }) => { const nx = pi.filter(x => x.project === p.id && x.kind === 'todo' && !x.done).sort((a, b) => b.prio - a.prio)[0]; return <li key={p.id}><Logo2 p={p} size={32} /><button className="gr tx" onClick={() => goProject(p.id)}><b>{p.name}</b><small>{nx?.t ?? p.status}</small></button>{n > 0 && <em>{n} açık</em>}</li> })}</ul></Card>
}
export type { Status }
