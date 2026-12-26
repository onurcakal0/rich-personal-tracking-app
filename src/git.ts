import { create } from 'zustand'
import { useS, mut, toast } from './store'
import { addDays, iso, today, weekStart } from './lib/date'

const API = 'https://api.github.com', GRAPH = (u: string) => `https://github-contributions-api.jogruber.de/v4/${u}?y=last`
/** The GitHub user name typed on the Projects page. Only public data is read, no sign-in. */
export const user = () => useS.getState().profile.github.trim().replace(/^@|^https?:\/\/github\.com\//, '')
export type Commit = { d: string; h: number; repo: string; sha: string; m: string; at: number }
type Cache = { who?: string; commits: Commit[]; graph: Record<string, number>; snap: string; at: number; live?: boolean }
const KEY = 'rich-git', old: Cache = (() => { try { return JSON.parse(localStorage.getItem(KEY) ?? '') } catch { return { commits: [], graph: {}, snap: '', at: 0 } } })()
export const useGit = create<Cache & { busy: boolean; live: boolean; err: string }>()(() => ({ ...old, busy: false, live: !!old.live && Date.now() - old.at < 15 * 60000, err: '' }))

const json = async <T,>(u: string): Promise<T> => { const r = await fetch(u, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(String(r.status)); return r.json() }
const make = (date: string, repo: string, sha: string, m: string): Commit => { const x = new Date(date); return { d: iso(x), h: x.getHours(), repo, sha: sha.slice(0, 7), m: m.split('\n')[0].slice(0, 120), at: x.getTime() } }

/** The first run reads the last year of the most recently pushed repos; later runs only ask for what is newer. */
export async function loadGit(force = false) {
  const u = user(); let s = useGit.getState()
  if (s.who !== u) { useGit.setState({ who: u, commits: [], graph: {}, snap: '', at: 0, live: false, err: '' }); s = useGit.getState(); localStorage.removeItem(KEY) }
  if (!u || s.busy || (!force && Date.now() - s.at < 10 * 60000)) return
  useGit.setState({ busy: true, err: '' })
  const seen = new Set(s.commits.map(c => c.sha)), since = s.snap ? new Date(Date.parse(s.snap) - 2 * 864e5).toISOString() : new Date(Date.now() - 371 * 864e5).toISOString()
  try {
    type R = { name: string; fork: boolean; pushed_at: string }; type C = { sha: string; author: { login: string } | null; commit: { message: string; author: { date: string } } }
    const [graph, repos] = await Promise.all([json<{ contributions: { date: string; count: number }[] }>(GRAPH(u)).catch(() => null), json<R[]>(`${API}/users/${encodeURIComponent(u)}/repos?per_page=100&sort=pushed`)])
    const fresh = await Promise.all(repos.filter(r => !r.fork && r.pushed_at > since).slice(0, 8).map(async r => (await json<C[]>(`${API}/repos/${encodeURIComponent(u)}/${r.name}/commits?per_page=100&since=${since}`).catch(() => [])).filter(c => c.author?.login.toLowerCase() === u.toLowerCase()).map(c => make(c.commit.author.date, r.name, c.sha, c.commit.message))))
    const commits = [...new Map([...s.commits, ...fresh.flat()].map(c => [c.sha + c.repo, c])).values()].sort((a, b) => b.at - a.at)
    const next: Cache = { who: u, live: true, commits, snap: new Date().toISOString(), at: Date.now(), graph: graph ? Object.fromEntries(graph.contributions.filter(x => x.count).map(x => [x.date, x.count])) : s.graph }
    if (user() !== u) return void useGit.setState({ busy: false })
    useGit.setState({ ...next, live: true, busy: false }); localStorage.setItem(KEY, JSON.stringify(next))
    const n = commits.filter(c => !seen.has(c.sha) && c.d >= addDays(today(), -1)).length; if (seen.size && n) toast(`${n} yeni commit geldi`)
    record()
  } catch (e) { const m = (e as Error).message; useGit.setState({ busy: false, err: m === '404' ? 'Bu adla bir GitHub hesabı bulunamadı.' : m === '403' || m === '429' ? 'GitHub’ın saatlik sorgu sınırı doldu, biraz sonra yeniden dener.' : s.commits.length ? 'GitHub’a ulaşılamadı, son bilinen hali gösteriliyor.' : 'Commit geçmişi alınamadı. İnterneti kontrol et.' }) }
}
/** Commits per day; GitHub's own graph also knows private work, so the larger number counts. */
export const perDay = (g: Pick<Cache, 'commits' | 'graph'>, repo = '') => { const o: Record<string, number> = {}; for (const c of g.commits) if (!repo || c.repo === repo) o[c.d] = (o[c.d] ?? 0) + 1; if (!repo) for (const d in g.graph) o[d] = Math.max(o[d] ?? 0, g.graph[d]); return o }
/** Hands the counts to the saved state, from the first day this existed on, so commits earn XP but the past does not flood it. */
function record() {
  const s = useS.getState(), from = s.gitFrom || today(), n = perDay(useGit.getState()), ch = Object.entries(n).filter(([d, c]) => d >= from && d <= today() && (s.git[d] ?? 0) < c)
  if (!s.gitFrom || ch.length) mut(x => { x.gitFrom ||= from; ch.forEach(([d, c]) => { x.git[d] = c }) })
}
export function stats(n: Record<string, number>) {
  const t = today(), run = (d: string) => { let k = 0; while (n[d]) { k++; d = addDays(d, -1) } return k }, days = Object.keys(n).filter(d => n[d]).sort(), wk = weekStart(t), sum = (a: string, b: string) => { let k = 0; for (let d = a; d <= b; d = addDays(d, 1)) k += n[d] ?? 0; return k }
  let best = 0; for (const d of days) if (!n[addDays(d, 1)]) best = Math.max(best, run(d))
  const top = days.reduce((a, d) => n[d] > (n[a] ?? 0) ? d : a, '')
  return { today: n[t] ?? 0, week: sum(wk, t), last: sum(addDays(wk, -7), addDays(wk, -1)), streak: n[t] ? run(t) : run(addDays(t, -1)), best, total: days.reduce((a, d) => a + n[d], 0), active: days.length, top, topN: n[top] ?? 0 }
}
export const weeks = (n: Record<string, number>, k: number) => { const w0 = weekStart(today()); return Array.from({ length: k }, (_, i) => { const w = addDays(w0, (i - k + 1) * 7); let c = 0; for (let d = 0; d < 7; d++) c += n[addDays(w, d)] ?? 0; return { w, c } }) }
if (location.hash !== '#weekly') { setTimeout(() => loadGit(), 1500); setInterval(() => { if (!document.hidden) loadGit() }, 5 * 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) loadGit() }) }
