import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, Reorder, useDragControls } from 'motion/react'
import { FileText, Plus, Star, Trash2, GripVertical, ChevronRight, Search, Type, Heading1, Heading2, CheckSquare, List, ListOrdered, Quote, Lightbulb, Code, Minus, Sparkles, Rocket, Heart, Music, Plane, Home, Briefcase, Camera, FolderPlus, Copy, PanelLeft, type LucideIcon } from 'lucide-react'
import { useS, mut, act, type Block, type BlockType, type Page } from '../store'
import { Btn, Check, Grow, useLit, spring } from '../ui'
import { uid } from '../lib/date'
import { fold } from '../lib/foods'
import { useNarrow } from './week'

const ICONS: Record<string, LucideIcon> = { file: FileText, sparkles: Sparkles, rocket: Rocket, heart: Heart, music: Music, plane: Plane, home: Home, work: Briefcase, camera: Camera, idea: Lightbulb, star: Star }
const TYPES: { t: BlockType; l: string; k: string; i: LucideIcon }[] = [
  { t: 'p', l: 'Metin', k: 'metin yazi', i: Type }, { t: 'h1', l: 'Büyük başlık', k: 'baslik h1', i: Heading1 }, { t: 'h2', l: 'Küçük başlık', k: 'baslik h2', i: Heading2 }, { t: 'todo', l: 'Yapılacak', k: 'todo yapilacak gorev', i: CheckSquare },
  { t: 'ul', l: 'Madde listesi', k: 'liste madde', i: List }, { t: 'ol', l: 'Numaralı liste', k: 'liste numara', i: ListOrdered }, { t: 'quote', l: 'Alıntı', k: 'alinti', i: Quote }, { t: 'call', l: 'Vurgu kutusu', k: 'vurgu kutu not', i: Lightbulb }, { t: 'code', l: 'Kod', k: 'kod code', i: Code }, { t: 'div', l: 'Ayraç', k: 'ayrac cizgi', i: Minus },
]
const MD: [string, BlockType][] = [['# ', 'h1'], ['## ', 'h2'], ['- ', 'ul'], ['* ', 'ul'], ['1. ', 'ol'], ['[] ', 'todo'], ['[ ] ', 'todo'], ['> ', 'quote'], ['! ', 'call'], ['``` ', 'code']]
const blank = (type: BlockType = 'p', text = ''): Block => ({ id: uid(), type, text })
const newPage = (parent: string | null = null): Page => ({ id: uid(), title: '', icon: 'file', parent, fav: false, blocks: [blank()], updated: new Date().toISOString() })
const kids = (l: Page[], id: string): string[] => l.filter(p => p.parent === id).flatMap(p => [p.id, ...kids(l, p.id)])

export function Notes() {
  const pages = useS(s => s.pages), [id, setId] = useState<string | null>(() => sessionStorage.getItem('page') ?? pages[0]?.id ?? null), [q, setQ] = useState(''), [shut, setShut] = useState<string[]>([])
  const phone = useNarrow(820), [side, setSide] = useState(!phone), a = useLit(), b = useLit()
  const page = pages.find(p => p.id === id) ?? pages[0]
  useEffect(() => { const f = (e: Event) => setId((e as CustomEvent).detail); addEventListener('rich-page', f); return () => removeEventListener('rich-page', f) }, [])
  useEffect(() => { if (id) sessionStorage.setItem('page', id) }, [id])
  const open = (x: string) => { setId(x); if (phone) setSide(false) }
  const add = (parent: string | null = null) => { const p = newPage(parent); mut(s => { s.pages.push(p) }); open(p.id) }
  const del = (p: Page) => { const all = [p.id, ...kids(pages, p.id)]; act(all.length > 1 ? `${all.length} sayfa silindi` : 'Sayfa silindi', s => { s.pages = s.pages.filter(x => !all.includes(x.id)) }); setId(p.parent) }
  const hits = pages.filter(p => fold(p.title + ' ' + p.blocks.map(x => x.text).join(' ')).includes(fold(q)))
  const tree = (parent: string | null, lv: number): React.ReactNode => pages.filter(p => p.parent === parent || (parent === null && p.parent && !pages.some(x => x.id === p.parent))).map(p => {
    const has = pages.some(x => x.parent === p.id), cl = shut.includes(p.id)
    return <div key={p.id}><Item p={p} lv={lv} on={p.id === page?.id} go={() => open(p.id)} tw={has ? <button className="tw" aria-label={cl ? 'Aç' : 'Kapat'} onClick={e => { e.stopPropagation(); setShut(cl ? shut.filter(x => x !== p.id) : [...shut, p.id]) }}><motion.span animate={{ rotate: cl ? 0 : 90 }}><ChevronRight size={13} /></motion.span></button> : <span className="tw" />} add={() => add(p.id)} />
      <AnimatePresence initial={false}>{has && !cl && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }} transition={{ duration: .2 }}>{tree(p.id, lv + 1)}</motion.div>}</AnimatePresence></div>
  })
  const favs = pages.filter(p => p.fav)
  return (
    <div className={`notes ${side ? '' : 'noside'}`}>
      <AnimatePresence initial={false}>{side && <motion.aside ref={a} className="card nside" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24, transition: { duration: .12 } }}>
        <div className="srch"><Search size={15} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Notlarda ara" aria-label="Notlarda ara" /></div>
        {q ? hits.map(p => <Item key={p.id} p={p} lv={0} on={p.id === page?.id} go={() => open(p.id)} />) : <>{favs.length > 0 && <><h3>Yıldızlı</h3>{favs.map(p => <Item key={p.id} p={p} lv={0} on={false} go={() => open(p.id)} />)}</>}<h3>Sayfalar</h3>{tree(null, 0)}</>}
        {q && !hits.length && <p className="sub">Eşleşen not yok.</p>}
        <Btn icon={Plus} onClick={() => add()}>Yeni sayfa</Btn></motion.aside>}</AnimatePresence>
      <motion.section ref={b} className="card doc" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <div className="doc-t"><Btn kind="bare" icon={PanelLeft} label="Sayfa listesi" onClick={() => setSide(!side)} /><div className="crumb">{page && trail(pages, page).map(p => <button key={p.id} onClick={() => open(p.id)}>{p.title || 'Adsız'}</button>)}</div>
          {page && <><Btn kind="bare" icon={FolderPlus} label="Alt sayfa ekle" onClick={() => add(page.id)} /><Btn kind="bare" icon={Star} className={page.fav ? 'lit' : ''} label={page.fav ? 'Yıldızı kaldır' : 'Yıldızla'} onClick={() => mut(s => { const p = s.pages.find(p => p.id === page.id)!; p.fav = !p.fav })} /><Btn kind="bare" icon={Copy} label="Sayfayı çoğalt" onClick={() => { const c = structuredClone(page); c.id = uid(); c.title += ' (kopya)'; c.blocks.forEach(x => { x.id = uid() }); mut(s => { s.pages.push(c) }); open(c.id) }} /><Btn kind="bare" icon={Trash2} label="Sayfayı sil" onClick={() => del(page)} /></>}</div>
        {page ? <motion.div key={page.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .22 }}><Editor page={page} subs={pages.filter(p => p.parent === page.id)} open={open} /></motion.div> : <div className="empty"><FileText size={26} /><b>Sayfa yok</b><p>İlk notunu aç.</p><Btn kind="solid" icon={Plus} onClick={() => add()}>Yeni sayfa</Btn></div>}
      </motion.section>
    </div>
  )
}
const trail = (l: Page[], p: Page): Page[] => { const up = l.find(x => x.id === p.parent); return up ? [...trail(l, up), p] : [p] }

function Item({ p, lv, on, go, tw, add }: { p: Page; lv: number; on: boolean; go: () => void; tw?: React.ReactNode; add?: () => void }) {
  const I = ICONS[p.icon] ?? FileText
  return <div className={`nitem ${on ? 'on' : ''}`} style={{ paddingLeft: 4 + lv * 15 }}>{on && <motion.span layoutId="nitem" className="nitem-p" transition={spring} />}{tw}<button onClick={go}><I size={15} /><span>{p.title || 'Adsız'}</span></button>{add && <button className="tw hov" aria-label="Alt sayfa ekle" onClick={add}><Plus size={13} /></button>}</div>
}

function Editor({ page, subs, open }: { page: Page; subs: Page[]; open: (id: string) => void }) {
  const [menu, setMenu] = useState<{ id: string; q: string; i: number } | null>(null), [icons, setIcons] = useState(false)
  const els = useRef(new Map<string, HTMLTextAreaElement>()), want = useRef<{ id: string; at: number } | null>(null)
  const title = useRef<HTMLTextAreaElement | null>(null)
  const ed = (fn: (p: Page) => void) => mut(s => { const p = s.pages.find(p => p.id === page.id)!; fn(p); p.updated = new Date().toISOString() })
  useLayoutEffect(() => { const w = want.current; if (w) { const el = els.current.get(w.id); if (el) { el.focus(); el.setSelectionRange(w.at, w.at); want.current = null } } })
  useEffect(() => { if (!page.title && page.blocks.length === 1 && !page.blocks[0].text) title.current?.focus() }, [page.id])
  const focus = (id: string, at = 0) => { want.current = { id, at } }
  const opts = menu ? TYPES.filter(t => fold(t.l + ' ' + t.k).includes(fold(menu.q))) : []
  const choose = (b: Block, t: BlockType) => {
    setMenu(null)
    ed(p => { const i = p.blocks.findIndex(x => x.id === b.id); p.blocks[i] = { ...p.blocks[i], type: t, text: '' }; if (t === 'div') { const n = blank(); p.blocks.splice(i + 1, 0, n); focus(n.id) } else focus(b.id) })
  }
  const change = (b: Block, v: string, at: number) => {
    if (b.type === 'p') {
      if (v === '---') return choose(b, 'div')
      const m = MD.find(([k]) => v.startsWith(k) && !b.text.startsWith(k))
      if (m) { focus(b.id, Math.max(0, at - m[0].length)); return ed(p => { const x = p.blocks.find(x => x.id === b.id)!; x.type = m[1]; x.text = v.slice(m[0].length) }) }
    }
    setMenu(b.type !== 'code' && /^\/[^\s]*$/.test(v) ? { id: b.id, q: v.slice(1), i: 0 } : null)
    ed(p => { p.blocks.find(x => x.id === b.id)!.text = v })
  }
  const key = (b: Block, i: number, e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget, at = el.selectionStart, none = at === el.selectionEnd
    if (e.nativeEvent.isComposing) return
    if (menu?.id === b.id && opts.length) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); return setMenu({ ...menu, i: (menu.i + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length }) }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); return choose(b, opts[Math.min(menu.i, opts.length - 1)].t) }
      if (e.key === 'Escape') { e.stopPropagation(); return setMenu(null) }
    }
    if (e.key === 'Enter' && !e.shiftKey && b.type !== 'code') {
      e.preventDefault()
      if (!b.text && b.type !== 'p') return ed(p => { p.blocks[i].type = 'p' })
      const cont = ['ul', 'ol', 'todo'].includes(b.type), n = blank(cont ? b.type : 'p', b.text.slice(el.selectionEnd)); focus(n.id)
      return ed(p => { p.blocks[i].text = b.text.slice(0, at); p.blocks.splice(i + 1, 0, n) })
    }
    if (e.key === 'Enter' && e.metaKey && b.type === 'code') { e.preventDefault(); const n = blank(); focus(n.id); return ed(p => { p.blocks.splice(i + 1, 0, n) }) }
    if (e.key === 'Backspace' && at === 0 && none) {
      if (b.type !== 'p') { e.preventDefault(); return ed(p => { p.blocks[i].type = 'p' }) }
      if (i === 0) return
      e.preventDefault(); const up = page.blocks[i - 1]
      if (up.type === 'div') { focus(b.id); return ed(p => { p.blocks.splice(i - 1, 1) }) }
      focus(up.id, up.text.length); return ed(p => { p.blocks[i - 1].text += b.text; p.blocks.splice(i, 1) })
    }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const j = i + (e.key === 'ArrowUp' ? -1 : 1); if (j < 0 || j >= page.blocks.length) return
      e.preventDefault(); focus(b.id, at); return ed(p => { const [x] = p.blocks.splice(i, 1); p.blocks.splice(j, 0, x) })
    }
    const near = (d: number) => { for (let j = i + d; j >= 0 && j < page.blocks.length; j += d) if (page.blocks[j].type !== 'div') return page.blocks[j] }
    if (e.key === 'ArrowUp' && at === 0 && none) { const n = near(-1); if (n) { e.preventDefault(); const x = els.current.get(n.id); x?.focus(); x?.setSelectionRange(n.text.length, n.text.length) } }
    if (e.key === 'ArrowDown' && at === b.text.length && none) { const n = near(1); if (n) { e.preventDefault(); const x = els.current.get(n.id); x?.focus(); x?.setSelectionRange(0, 0) } }
  }
  const paste = (b: Block, i: number, e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const t = e.clipboardData.getData('text/plain').replace(/\r/g, '')
    if (b.type === 'code' || !t.includes('\n')) return
    e.preventDefault()
    const el = e.currentTarget, head = b.text.slice(0, el.selectionStart), tail = b.text.slice(el.selectionEnd)
    const ls = t.split('\n').filter(x => x.trim()).map(x => { const m = MD.find(([k]) => x.startsWith(k)); return m ? blank(m[1], x.slice(m[0].length)) : blank('p', x) })
    if (!ls.length) return
    const last = ls.at(-1)!; focus(last.id, last.text.length); last.text += tail
    ed(p => { if (head) { p.blocks[i].text = head; p.blocks.splice(i + 1, 0, ...ls) } else p.blocks.splice(i, 1, ...ls) })
  }
  let n = 0
  const nums = page.blocks.map(b => (n = b.type === 'ol' ? n + 1 : 0))
  const I = ICONS[page.icon] ?? FileText, td = page.blocks.filter(b => b.type === 'todo')
  return (
    <div className="doc-b">
      <div className="pic"><button className="picb" onClick={() => setIcons(!icons)} aria-label="Simgeyi değiştir"><I size={26} /></button><AnimatePresence>{icons && <motion.div className="icp" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>{Object.entries(ICONS).map(([k, X]) => <button key={k} aria-label={k} onClick={() => { ed(p => { p.icon = k }); setIcons(false) }}><X size={17} /></button>)}</motion.div>}</AnimatePresence></div>
      <Grow className="bare doc-h" value={page.title} placeholder="Adsız" aria-label="Sayfa başlığı" inner={el => { title.current = el }} onChange={e => ed(p => { p.title = e.target.value.replace(/\n/g, '') })} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); const b = page.blocks[0]; if (b && !b.text) els.current.get(b.id)?.focus(); else { const x = blank(); focus(x.id); ed(p => { p.blocks.unshift(x) }) } } }} />
      {td.length > 0 && <p className="sub tdn">{td.filter(b => b.done).length}/{td.length} yapıldı</p>}
      <Reorder.Group axis="y" values={page.blocks} onReorder={v => ed(p => { p.blocks = v })} className="blocks">
        {page.blocks.map((b, i) => <Row key={b.id} b={b}>
          {b.type === 'todo' && <Check on={!!b.done} label={b.text} size={20} onClick={() => ed(p => { p.blocks[i].done = !p.blocks[i].done })} />}{b.type === 'ul' && <i className="bul" />}{b.type === 'ol' && <span className="oln">{nums[i]}.</span>}{b.type === 'call' && <Lightbulb size={18} />}
          {b.type === 'div' ? <button className="hr" aria-label="Ayraç, silmek için dokun" onClick={() => ed(p => { p.blocks.splice(i, 1) })}><hr /></button> : <Grow inner={el => { if (el) els.current.set(b.id, el); else els.current.delete(b.id) }} className="bare" value={b.text} spellCheck={false} aria-label={TYPES.find(t => t.t === b.type)!.l} placeholder={b.type === 'p' ? (page.blocks.length === 1 ? 'Yazmaya başla, seçenekler için /' : '') : TYPES.find(t => t.t === b.type)!.l} onChange={e => change(b, e.target.value, e.target.selectionStart)} onKeyDown={e => key(b, i, e)} onPaste={e => paste(b, i, e)} onBlur={() => setTimeout(() => setMenu(m => m?.id === b.id ? null : m), 150)} />}
          <AnimatePresence>{menu?.id === b.id && opts.length > 0 && <motion.div className="slash" initial={{ opacity: 0, y: -6, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: .97, transition: { duration: .1 } }} transition={spring}>{opts.map((o, k) => <button key={o.t} className={k === menu.i ? 'on' : ''} onPointerDown={e => { e.preventDefault(); choose(b, o.t) }}><o.i size={16} />{o.l}</button>)}</motion.div>}</AnimatePresence>
        </Row>)}
      </Reorder.Group>
      <button className="tail" aria-label="Sona satır ekle" onClick={() => { const l = page.blocks.at(-1); if (l && l.type === 'p' && !l.text) els.current.get(l.id)?.focus(); else { const x = blank(); focus(x.id); ed(p => { p.blocks.push(x) }) } }} />
      {subs.length > 0 && <div className="subs">{subs.map(p => { const X = ICONS[p.icon] ?? FileText; return <button key={p.id} onClick={() => open(p.id)}><X size={16} />{p.title || 'Adsız'}<ChevronRight size={15} /></button> })}</div>}
    </div>
  )
}

function Row({ b, children }: { b: Block; children: React.ReactNode }) {
  const c = useDragControls()
  return <Reorder.Item value={b} dragListener={false} dragControls={c} className={`block b-${b.type} ${b.done && b.type === 'todo' ? 'off' : ''}`} transition={{ duration: .18 }}><span className="grab" onPointerDown={e => { e.preventDefault(); c.start(e) }} title="Sürükle"><GripVertical size={15} /></span>{children}</Reorder.Item>
}
