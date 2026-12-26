import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CornerDownLeft, Search, FileText, CheckCircle2, CalendarDays, Wallet, Target, GraduationCap, BookOpen, Plus, FolderGit2, type LucideIcon } from 'lucide-react'
import { useS, quickAdd } from './store'
import { parse } from './lib/parse'
import { DAYS, relDay, hm, nf, fmt } from './lib/date'
import { fold } from './lib/foods'
import { VIEWS, go } from './App'
import { spring } from './ui'
import { goProject } from './pages/projects'

type Row = { id: string; i: LucideIcon; t: string; s?: string; run: () => void }
export const describe = (line: string) => {
  const p = parse(line)
  if (!p) return null
  if (p.kind === 'money') return { p, i: Wallet, s: `${p.dir === 'in' ? 'Gelir' : 'Gider'} · ${nf(p.amount, 2)} ₺` }
  if (p.kind === 'event') return { p, i: CalendarDays, s: `Plan · ${p.days.length === 7 ? 'Her gün' : p.days.length ? 'Her ' + p.days.map(d => DAYS[d]).join(', ') : relDay(p.date)} ${hm(p.start)}` }
  return { p, i: CheckCircle2, s: `Görev${p.date ? ' · ' + relDay(p.date) : ''}` }
}

export function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const s = useS()
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => { if (open) { setQ(''); setSel(0) } }, [open])

  const rows = useMemo<Row[]>(() => {
    if (!open) return []
    const f = fold(q.trim()), hit = (t: string) => fold(t).includes(f)
    const nav = VIEWS.filter(v => !f || hit(v.l)).map(v => ({ id: v.id, i: v.i, t: v.l, s: 'Bölüm', run: () => go(v.id) }))
    if (!f) return nav
    const d = describe(q)
    const add: Row[] = d ? [{ id: 'add', i: Plus, t: d.p.title, s: d.s + ' olarak ekle', run: () => { quickAdd(q) } }] : []
    const vague = d?.p.kind === 'task' && !d.p.date
    const hits: Row[] = [
      ...nav,
      ...s.pages.filter(p => hit(p.title) || p.blocks.some(b => hit(b.text))).slice(0, 5).map(p => ({ id: p.id, i: FileText, t: p.title || 'Adsız', s: 'Not', run: () => { sessionStorage.setItem('page', p.id); go('notes'); dispatchEvent(new CustomEvent('rich-page', { detail: p.id })) } })),
      ...s.tasks.filter(t => hit(t.title)).slice(0, 5).map(t => ({ id: t.id, i: CheckCircle2, t: t.title, s: t.done ? 'Biten görev' : 'Görev', run: () => go('week') })),
      ...s.events.filter(e => hit(e.title)).slice(0, 4).map(e => ({ id: e.id, i: CalendarDays, t: e.title, s: hm(e.start), run: () => go('week') })),
      ...s.areas.flatMap(a => a.goals).filter(g => hit(g.title)).slice(0, 4).map(g => ({ id: g.id, i: Target, t: g.title, s: 'Hedef', run: () => go('year') })),
      ...s.projects.filter(p => hit(p.name)).slice(0, 4).map(p => ({ id: 'p' + p.id, i: FolderGit2, t: p.name, s: 'Proje', run: () => goProject(p.id) })),
      ...s.pitems.filter(p => hit(p.t + ' ' + p.body)).slice(0, 5).map(p => ({ id: p.id, i: FolderGit2, t: p.t, s: s.projects.find(q => q.id === p.project)?.name ?? 'Proje', run: () => goProject(p.project) })),
      ...s.courses.filter(c => hit(c.name)).slice(0, 4).map(c => ({ id: c.id, i: GraduationCap, t: c.name, s: 'Ders', run: () => go('courses') })),
      ...Object.entries(s.journal).filter(([, j]) => hit(j.title + ' ' + j.body)).slice(-4).map(([d, j]) => ({ id: 'j' + d, i: BookOpen, t: j.title || j.body.slice(0, 50), s: fmt(d, { day: 'numeric', month: 'long' }), run: () => { sessionStorage.setItem('diary', d); go('diary') } })),
    ]
    return vague ? [...hits, ...add] : [...add, ...hits]
  }, [q, open, s])
  const cur = Math.min(sel, rows.length - 1)
  useEffect(() => { list.current?.children[cur]?.scrollIntoView({ block: 'nearest' }) }, [cur])
  const run = (r?: Row) => { if (r) { onClose(); r.run() } }

  return <AnimatePresence>{open && (
    <motion.div className="scrim top-a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .14 }} onPointerDown={e => e.target === e.currentTarget && onClose()}>
      <motion.div className="palette" role="dialog" aria-label="Ara veya ekle" initial={{ opacity: 0, y: -14, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: .97, transition: { duration: .12 } }} transition={spring}>
        <div className="pal-q"><Search size={19} /><input autoFocus value={q} onChange={e => { setQ(e.target.value); setSel(0) }} placeholder="Ara ya da yaz: yarın 16:00 dişçi" aria-label="Ara veya ekle"
          onKeyDown={e => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setSel(Math.min(rows.length - 1, cur + 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setSel(Math.max(0, cur - 1)) }
            if (e.key === 'Enter') run(rows[cur])
            if (e.key === 'Escape') onClose()
          }} /></div>
        <div className="pal-l" ref={list}>
          {rows.map((r, i) => <button key={r.id} className={i === cur ? 'on' : ''} onPointerMove={() => setSel(i)} onClick={() => run(r)}>
            {i === cur && <motion.span layoutId="pal" className="pal-p" transition={spring} />}<r.i size={17} /><span>{r.t}</span><em>{r.s}</em>{i === cur && <CornerDownLeft size={14} />}</button>)}
        </div>
      </motion.div>
    </motion.div>)}</AnimatePresence>
}
