import type { State } from '../store'
/* The state seen as small independent cells, so two devices can change different things and both survive.
   A cell is a path and a JSON value; null means deleted. The newest stamp wins per cell. */
type Any = Record<string, any>
export type Cells = Record<string, [number, unknown]>
const ITEMS = ['tasks', 'events', 'streaks', 'meals', 'workouts', 'courses', 'areas', 'money', 'subs', 'pages', 'activities', 'measures', 'vision', 'projects', 'pitems'] as const
const LOGGED = ['habits', 'supps', 'challenges', 'quests'] as const
const FIELDS = ['profile', 'wheel'] as const
const ATOMS = ['customFoods', 'program', 'home', 'book', 'budget', 'focusTitle', 'gitFrom'] as const
const NEWEST_FIRST = new Set(['tasks', 'workouts', 'money', 'courses', 'challenges', 'pitems'])
const bare = ({ log: _, ...x }: Any) => x

/** Calls out(path, value) for every cell that differs. Unchanged parts share references, so this is cheap. */
export function diff(a: State | null, b: State, out: (path: string, v: unknown) => void) {
  const A = (a ?? {}) as Any, B = b as Any
  const keyed = (p: string, x: Any = {}, y: Any = {}, each: (path: string, v: any, old: any) => void) => {
    if (x === y) return
    for (const k in y) if (x[k] !== y[k]) each(`${p}/${k}`, y[k], x[k])
    for (const k in x) if (!(k in y)) each(`${p}/${k}`, null, x[k])
  }
  const byId = (l: Any[] = []) => Object.fromEntries(l.map(x => [x.id, x]))
  for (const s of ITEMS) if (A[s] !== B[s]) keyed(s, byId(A[s]), byId(B[s]), (p, v) => out(p, v))
  for (const s of LOGGED) if (A[s] !== B[s]) keyed(s, byId(A[s]), byId(B[s]), (p, v, old) => {
    if (!v) return out(p, null)
    if (!old || JSON.stringify(bare(old)) !== JSON.stringify(bare(v))) out(p, bare(v))
    keyed(p + '/log', old?.log, v.log, (q, w) => out(q, w))
  })
  for (const s of FIELDS) keyed(s, A[s], B[s], (p, v) => out(p, v))
  for (const s of ATOMS) if (A[s] !== B[s]) out(s, B[s])
  keyed('journal', A.journal, B.journal, (p, v) => out(p, v))
  keyed('xpLog', A.xpLog, B.xpLog, (p, v) => out(p, v))
  keyed('git', A.git, B.git, (p, v) => out(p, v))
  keyed('mail', A.mail?.done, B.mail?.done, (p, v) => out(p, v))
  keyed('days', A.days, B.days, (p, v, old) => { if (v) keyed(p, old, v, (q, w) => out(q, w)) })
  if (A.music?.links !== B.music?.links) out('links', B.music.links)
}

/** Writes cells into a draft. Items before their logs. */
export function write(d: State, cells: [string, unknown][], emptyDay: () => Any) {
  const D = d as Any
  for (const [path, v] of cells.sort((a, b) => a[0].split('/').length - b[0].split('/').length)) {
    const [s, k, f, t] = path.split('/')
    if ([k, f, t].some(x => x === '__proto__' || x === 'constructor')) continue
    if ((ATOMS as readonly string[]).includes(s)) { if (v !== null) D[s] = v }
    else if (s === 'links') { if (Array.isArray(v)) d.music.links = v }
    else if ((FIELDS as readonly string[]).includes(s)) { if (v !== null) D[s][k] = v }
    else if (s === 'journal' || s === 'mail' || s === 'xpLog' || s === 'git') { const m: Any = s === 'mail' ? d.mail.done : D[s]; if (v === null) delete m[k]; else m[k] = v }
    else if (s === 'days') { if (v !== null) { D.days[k] ??= emptyDay(); D.days[k][f] = v } }
    else if ((ITEMS as readonly string[]).includes(s) || (LOGGED as readonly string[]).includes(s)) {
      const l: Any[] = D[s], i = l.findIndex(x => x.id === k), logged = (LOGGED as readonly string[]).includes(s)
      if (f === 'log') { if (i >= 0) { if (v === null) delete l[i].log[t]; else l[i].log[t] = v } }
      else if (v === null) { if (i >= 0) l.splice(i, 1) }
      else { const x = logged ? { ...(v as Any), log: i >= 0 ? l[i].log : {} } : v as Any; if (i >= 0) l[i] = x; else if (NEWEST_FIRST.has(s)) l.unshift(x); else l.push(x) }
    }
  }
}
export const listCells = (s: State) => { const o: [string, unknown][] = []; diff(null, s, (p, v) => o.push([p, v])); return o }
export const isItem = (p: string) => p.split('/').length === 2 && ([...ITEMS, ...LOGGED] as string[]).includes(p.split('/')[0])
