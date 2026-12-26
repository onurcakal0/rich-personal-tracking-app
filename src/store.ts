import { create } from 'zustand'
import { produce } from 'immer'
import { today, uid, addDays, diffDays, dow, nowMin } from './lib/date'
import type { Food } from './lib/foods'
import type { ProgDay, ProgEx, Cfg } from './lib/workout'
import { parse, type Parsed } from './lib/parse'
import { packPhotos } from './photo'
import { SEED, type Project, type PItem } from './lib/projects'
import { firstQuests, readQuest, type Quest } from './lib/quest'

export type Task = { id: string; title: string; date: string | null; done: boolean; doneAt?: string; prio: number; list: string; sub: { id: string; t: string; done: boolean }[]; note: string }
export type Ev = { id: string; title: string; date: string; start: number; len: number; days: number[]; done: Record<string, true>; skip: Record<string, true> }
export type Day = { water: number; sleep: number; mood: number; energy: number; focus: number; pages: number; line: string; weight: number; breath: number; top: { t: string; d: boolean }[] }
export type Journal = { title: string; body: string; grat: string[]; at: string }
export type Meal = { id: string; date: string; meal: string; name: string; unit: string; qty: number; k: number; p: number; c: number; f: number }
export type SetLog = { ex: string; kg: number; reps: number }
export type Workout = { id: string; date: string; name: string; secs: number; sets: SetLog[] }
export type Course = {
  id: string; name: string; credit: number; status: 'Kaldım' | 'Alıyorum' | 'Geçtim'; pass: number; examDate: string | null
  parts: { id: string; name: string; weight: number; grade: number | null }[]; topics: { id: string; t: string; done: boolean; at?: string }[]; note: string; passedAt?: string
}
export type Goal = { id: string; title: string; unit: string; target: number; current: number; steps: { id: string; t: string; done: boolean; at?: string }[]; doneAt?: string }
export type Area = { id: string; title: string; goals: Goal[] }
export type BlockType = 'p' | 'h1' | 'h2' | 'todo' | 'ul' | 'ol' | 'quote' | 'call' | 'code' | 'div'
export type Block = { id: string; type: BlockType; text: string; done?: boolean }
export type Page = { id: string; title: string; icon: string; parent: string | null; fav: boolean; blocks: Block[]; updated: string }
export type Money = { id: string; date: string; title: string; amount: number; dir: 'in' | 'out'; cat: string }
export type Session = { name: string; startedAt: number; ex: (ProgEx & { log: { kg: number; reps: number; done: boolean }[] })[]; restEnd: number } | null

/** size: 0 small, 1 medium, 2 large. Photo and quote cards carry their own content. */
export type HomeCard = { id: string; type: string; size: 0 | 1 | 2; photo?: string; text?: string; by?: string }
export type Challenge = { id: string; title: string; area: string; days: number; level: number; start: string; log: Record<string, true>; joker: number; doneAt?: string }

export type Activity = { id: string; date: string; name: string; mins: number; kcal: number }
/** One row per day, keyed by its date. All lengths in cm. */
export type Measure = { id: string; waist?: number; chest?: number; hips?: number; shoulders?: number; biceps?: number; thigh?: number; neck?: number }

export type State = {
  v: 1
  profile: { name: string; github: string; sex: 'Erkek' | 'Kadın'; age: number; height: number; weight: number; activity: number; aim: 'Ver' | 'Koru' | 'Al'; kcal: number; protein: number; water: number; sleep: number; focus: number }
  ui: { look: string; glow: number; intro: boolean; scene: boolean }
  home: HomeCard[]; music: { on: boolean; links: { uri: string; name: string }[] }; mail: { done: Record<string, true> }; weekly: { on: boolean; to: string; since: string }
  tasks: Task[]; events: Ev[]; habits: { id: string; title: string; log: Record<string, true> }[]
  streaks: { id: string; title: string; start: string; best: number }[]
  challenges: Challenge[]; supps: { id: string; name: string; dose: string; log: Record<string, true> }[]
  days: Record<string, Day>; journal: Record<string, Journal>
  customFoods: Food[]; meals: Meal[]
  program: { name: string; cfg: Cfg | null; days: ProgDay[] }; workouts: Workout[]; session: Session
  courses: Course[]; focusTitle: string; areas: Area[]; pages: Page[]
  money: Money[]; subs: { id: string; title: string; amount: number; day: number }[]; budget: number
  wheel: Record<string, number>; book: { title: string; goal: number }
  activities: Activity[]; measures: Measure[]; vision: { id: string; photo: string; text: string }[]; xpLog: Record<string, number>
  projects: Project[]; pitems: PItem[]; git: Record<string, number>; gitFrom: string; quests: Quest[]
  timer: { end: number; left: number; len: number; run: boolean }
}

const area = (title: string): Area => ({ id: uid(), title, goals: [] })
export const defaults = (): State => ({
  v: 1,
  profile: { name: '', github: '', sex: 'Erkek', age: 0, height: 0, weight: 0, activity: 1.55, aim: 'Koru', kcal: 0, protein: 0, water: 8, sleep: 8, focus: 90 },
  ui: { look: 'erguvan', glow: 1, intro: true, scene: true },
  home: [], music: { on: false, links: [] }, mail: { done: {} }, weekly: { on: false, to: '', since: '' },
  tasks: [], events: [],
  habits: ['30 dakika hareket', 'Yatmadan önce oku', 'Yarını planla'].map(title => ({ id: uid(), title, log: {} })),
  streaks: [], challenges: [], supps: [], days: {}, journal: {}, customFoods: [], meals: [],
  program: { name: 'Programım', cfg: null, days: [] }, workouts: [], session: null,
  courses: [], focusTitle: '2027 odağım', areas: ['Spor', 'Okul', 'Para', 'Kariyer', 'Kişisel'].map(area),
  pages: [{ id: uid(), title: 'Buradan başla', icon: 'sparkles', parent: null, fav: true, updated: new Date().toISOString(), blocks: [
    { id: uid(), type: 'p', text: 'Bu sayfa senin. Yaz, sil, yerini değiştir.' },
    { id: uid(), type: 'h2', text: 'Kısayollar' },
    { id: uid(), type: 'ul', text: 'Boş satırda / yaz: başlık, yapılacak, alıntı, liste seç' },
    { id: uid(), type: 'ul', text: '“# ”, “- ”, “[] ”, “> ” ile başlayan satır kendiliğinden dönüşür' },
    { id: uid(), type: 'ul', text: '⌘K her yerden arama ve hızlı ekleme açar' },
    { id: uid(), type: 'todo', text: 'İlk sayfanı aç', done: false },
  ] }],
  money: [], subs: [], budget: 0,
  wheel: { Beden: 5, Zihin: 5, Okul: 5, Para: 5, Sevgi: 5, Aile: 5, Eğlence: 5, Gelişim: 5 },
  book: { title: '', goal: 20 }, activities: [], measures: [], vision: [], xpLog: {}, projects: SEED, pitems: [], git: {}, gitFrom: '', quests: [], timer: { end: 0, left: 1500, len: 1500, run: false },
})

declare global { interface Window { __RICH_DATA__?: string | null; webkit?: { messageHandlers?: Record<string, { postMessage: (m: unknown) => void }> } } }
const KEY = 'rich-v1'
const native = () => window.webkit?.messageHandlers?.rich
export const hydrate = (raw: Partial<State>): State => {
  const d = defaults()
  return { ...d, ...raw, quests: raw.quests ?? firstQuests({ ...d, ...raw }), profile: { ...d.profile, ...raw.profile }, ui: { ...d.ui, ...raw.ui }, book: { ...d.book, ...raw.book }, timer: { ...d.timer, ...raw.timer }, music: { ...d.music, ...raw.music }, weekly: { ...d.weekly, ...raw.weekly } }
}
/** True when the stored data comes from a version that did not know missions yet. */
export let beforeQuests = false
function load(): State {
  const raw = window.__RICH_DATA__ || localStorage.getItem(KEY)
  if (!raw) return hydrate({})
  try { const o = JSON.parse(raw); beforeQuests = !o.quests; return hydrate(o) }
  catch { localStorage.setItem(KEY + '-bozuk-' + Date.now(), raw); return defaults() }
}

export const useS = create<State>()(() => load())
export const mut = (fn: (d: State) => void) => useS.setState(s => produce(s, d => { fn(d as State) }), true)

/* Toasts, with undo */
export type Toast = { id: string; text: string; undo?: () => void }
export const useToast = create<{ list: Toast[] }>()(() => ({ list: [] }))
export const toast = (text: string, undo?: () => void) => {
  const id = uid()
  useToast.setState(s => ({ list: [...s.list.slice(-2), { id, text, undo }] }))
  setTimeout(() => dropToast(id), undo ? 6000 : 2600)
}
export const dropToast = (id: string) => useToast.setState(s => ({ list: s.list.filter(t => t.id !== id) }))
/** Applies a change and offers to restore only the slices it touched. */
export const act = (text: string, fn: (d: State) => void) => {
  const prev = useS.getState()
  mut(fn)
  const next = useS.getState()
  const changed = (Object.keys(prev) as (keyof State)[]).filter(k => prev[k] !== next[k])
  toast(text, () => useS.setState(Object.fromEntries(changed.map(k => [k, prev[k]])) as Partial<State>))
}

/* Persistence: every change is written at once, so a crash or a forced quit loses nothing. */
let due = false, warned = false, quiet = false, mute = false
let stamp: ((prev: State, next: State, quiet: boolean) => string) | undefined
let written = useS.getState()
/** Sync registers here: it sees what each save changed and returns its own notes to store alongside. */
export const beforeSave = (fn: typeof stamp) => { stamp = fn }
const save = () => {
  due = false
  const next = useS.getState(), sync = stamp?.(written, next, quiet), json = JSON.stringify(next)
  written = next
  native()?.postMessage({ type: 'save', json, sync })
  try { localStorage.setItem(KEY, json) }
  catch { if (!native() && !warned) { warned = true; toast('Depolama doldu. Ben > Yedek bölümünden yedek al.') } }
}
export const saveNow = save
/** True while changes from the other device are being applied. */
export const fromSync = () => mute
/** Applies changes that came from the other device without marking them as made here. */
export const applyQuietly = (fn: (d: State) => void) => { if (due) save(); mute = true; try { mut(fn); useS.setState(s => hydrate(s), true) } finally { mute = false } quiet = true; try { save() } finally { quiet = false } }
useS.subscribe(() => { if (!due && !mute) { due = true; queueMicrotask(() => due && save()) } })
addEventListener('pagehide', () => due && save())
addEventListener('rich-savefail', () => toast('Diske yazılamadı. Boş alanı kontrol et.'))
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { mute = true; useS.setState(hydrate(JSON.parse(e.newValue)), true) } catch { /* ignore a half-written value */ } finally { mute = false; written = useS.getState() } } })
navigator.storage?.persist?.()

export const photoIds = (s: State) => [...s.home.flatMap(c => c.photo ? [c.photo] : []), ...s.vision.map(v => v.photo)]
export const exportData = async () => {
  const st = useS.getState(), json = JSON.stringify({ ...st, photos: await packPhotos(photoIds(st)) }), name = `rich-yedek-${today()}.json`
  if (native()) return native()!.postMessage({ type: 'export', json, name })
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/* Shared derivations and actions */
export const emptyDay: Day = { water: 0, sleep: 0, mood: 0, energy: 0, focus: 0, pages: 0, line: '', weight: 0, breath: 0, top: [{ t: '', d: false }, { t: '', d: false }, { t: '', d: false }] }
export const dayOf = (s: State, d: string): Day => s.days[d] ?? emptyDay
export const editDay = (d: string, fn: (x: Day) => void) => mut(s => { s.days[d] ??= structuredClone(emptyDay); fn(s.days[d]) })

export const eventsOn = (evs: Ev[], d: string) => evs.filter(e => !e.skip[d] && (e.days.length ? d >= e.date && e.days.includes(dow(d)) : e.date === d)).sort((a, b) => a.start - b.start)
export const newTask = (title: string, date: string | null = null, prio = 0, list = 'Genel'): Task => ({ id: uid(), title, date, done: false, prio, list, sub: [], note: '' })
export const newEvent = (title: string, date: string, start: number, len = 60, days: number[] = []): Ev => ({ id: uid(), title, date, start, len, days, done: {}, skip: {} })
export const toggleTask = (id: string) => mut(s => { const x = s.tasks.find(t => t.id === id)!; x.done = !x.done; x.doneAt = x.done ? today() : undefined })
export const toggleEvent = (id: string, d: string) => mut(s => { const x = s.events.find(e => e.id === id)!; if (x.done[d]) delete x.done[d]; else x.done[d] = true })
/** The XP is fixed at the moment of the tick. */
export const toggleQuest = (id: string, d = today()) => mut(s => { const q = s.quests.find(q => q.id === id)!; if (q.log[d]) delete q.log[d]; else q.log[d] = readQuest({ t: q.t, manual: true }).xp })
export const toggleHabit = (id: string, d: string) => mut(s => { const h = s.habits.find(h => h.id === id)!; if (h.log[d]) delete h.log[d]; else h.log[d] = true })

export const guessCat = (t: string) => {
  const l = t.toLocaleLowerCase('tr')
  const m: [string, RegExp][] = [['Market', /market|migros|bim|a101|şok|manav|kasap/], ['Yemek', /yemek|kahve|döner|burger|pizza|kafe|cafe|çay|lokanta|restoran|starbucks|tatlı/], ['Ulaşım', /otobüs|taksi|metro|benzin|akbil|dolmuş|uber|martı|tren|uçak/], ['Okul', /kitap|kırtasiye|kurs|harç|okul|fotokopi/], ['Eğlence', /sinema|oyun|steam|konser|netflix|spotify|maç/], ['Sağlık', /eczane|ilaç|doktor|salon|protein|dişçi/], ['Giyim', /ayakkabı|tişört|pantolon|mont|zara|giyim/], ['Fatura', /fatura|kira|elektrik|internet|telefon|aidat/]]
  return m.find(([, r]) => r.test(l))?.[0] ?? 'Diğer'
}
const insert = (s: State, p: Parsed) => {
  if (p.kind === 'task') s.tasks.unshift(newTask(p.title, p.date, p.prio))
  else if (p.kind === 'event') s.events.push(newEvent(p.title, p.date, p.start, p.len, p.days))
  else s.money.unshift({ id: uid(), date: today(), title: p.title, amount: p.amount, dir: p.dir, cat: p.dir === 'in' ? 'Gelir' : guessCat(p.title) })
}
export const quickAdd = (text: string) => {
  const list = text.split('\n').map(parse).filter((x): x is Parsed => !!x)
  if (!list.length) return list
  const n = { task: 0, event: 0, money: 0 }
  list.forEach(p => n[p.kind]++)
  const msg = [n.event && `${n.event} plan`, n.task && `${n.task} görev`, n.money && `${n.money} para kaydı`].filter(Boolean).join(', ')
  act(`${msg} eklendi`, s => list.forEach(p => insert(s, p)))
  return list
}

export const habitRun = (log: Record<string, true>) => {
  let d = today(), n = 0
  if (!log[d]) d = addDays(d, -1)
  while (log[d]) { n++; d = addDays(d, -1) }
  return n
}
/** A missed day spends a joker; the challenge only pauses, it never resets. */
export const challengeState = (c: Challenge) => {
  const n = Object.keys(c.log).length, t = today()
  const missed = Math.max(0, diffDays(c.start, t) - Object.keys(c.log).filter(d => d < t).length)
  return { n, missed, joker: Math.max(0, c.joker - missed), pct: n / c.days, done: n >= c.days }
}
/** Mifflin-St Jeor with activity factor; ±15-20% for the aim, never under a safe floor. */
export const calcKcal = (p: State['profile']) => {
  if (!p.age || !p.height || !p.weight) return 0
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'Erkek' ? 5 : -161)
  const x = bmr * p.activity * (p.aim === 'Ver' ? 0.82 : p.aim === 'Al' ? 1.12 : 1)
  return Math.round(Math.max(x, p.sex === 'Erkek' ? 1500 : 1200) / 10) * 10
}
export const targets = (p: State['profile']) => {
  const k = p.kcal || calcKcal(p) || 2000
  const pr = p.protein || (p.weight ? Math.round(p.weight * 1.8) : Math.round(k * 0.25 / 4))
  const f = Math.round(k * 0.27 / 9)
  return { k, p: pr, f, c: Math.max(0, Math.round((k - pr * 4 - f * 9) / 4)), set: !!(p.kcal || calcKcal(p)) }
}
export const intake = (meals: Meal[], d: string) => meals.filter(m => m.date === d).reduce((a, m) => ({ k: a.k + m.k * m.qty, p: a.p + m.p * m.qty, c: a.c + m.c * m.qty, f: a.f + m.f * m.qty }), { k: 0, p: 0, c: 0, f: 0 })
export const volume = (w: Workout) => w.sets.reduce((a, s) => a + s.kg * s.reps, 0)

export const goalPct = (g: Goal) => {
  if (g.target > 0) return Math.min(1, g.current / g.target)
  return g.steps.length ? g.steps.filter(s => s.done).length / g.steps.length : 0
}
/** Remembers the day a goal was completed, so its XP lands on that day. */
export const stampGoal = (g: Goal) => { if (goalPct(g) >= 1) g.doneAt ??= today(); else delete g.doneAt }
export const areaPct = (a: Area) => a.goals.length ? a.goals.reduce((x, g) => x + goalPct(g), 0) / a.goals.length : 0

/** Weighted average so far, and what the ungraded rest must average to pass. */
export const courseMath = (c: Course) => {
  const total = c.parts.reduce((a, p) => a + p.weight, 0) || 1
  const got = c.parts.reduce((a, p) => a + (p.grade ?? 0) * p.weight, 0) / total
  const left = c.parts.filter(p => p.grade === null).reduce((a, p) => a + p.weight, 0) / total
  return { got, left, need: left > 0 ? Math.max(0, (c.pass - got) / left) : null, sum: Math.round(total) }
}
export const nextExam = (s: State) => s.courses.filter(c => c.examDate && c.examDate >= today() && c.status !== 'Geçtim').sort((a, b) => a.examDate!.localeCompare(b.examDate!))

/** Share of today's planned things that are done. */
export const dayScore = (s: State, d = today()) => {
  const ev = eventsOn(s.events, d), ts = s.tasks.filter(t => t.date === d || (t.done && t.doneAt === d) || (d === today() && !t.done && t.date && t.date < d))
  const top = dayOf(s, d).top.filter(t => t.t), hb = s.habits
  const all = ev.length + ts.length + top.length + hb.length
  const done = ev.filter(e => e.done[d]).length + ts.filter(t => t.done).length + top.filter(t => t.d).length + hb.filter(h => h.log[d]).length
  return { all, done, pct: all ? done / all : 0 }
}

/* Focus timer */
export const timerLeft = (x: State['timer']) => x.run ? Math.max(0, Math.round((x.end - Date.now()) / 1000)) : x.left
export const timerSet = (len: number) => mut(s => { s.timer = { run: false, end: 0, left: len, len } })
export const timerToggle = () => mut(s => {
  const l = timerLeft(s.timer)
  s.timer = s.timer.run ? { ...s.timer, run: false, left: l } : { ...s.timer, run: true, end: Date.now() + (l || s.timer.len) * 1000 }
})
export const timerFinish = () => {
  const { len } = useS.getState().timer
  editDay(today(), d => { d.focus += Math.round(len / 60) })
  timerSet(len); chime(); toast(`${Math.round(len / 60)} dakika odak tamam`)
}
export const chime = () => {
  try {
    const a = new AudioContext(), g = a.createGain(); g.connect(a.destination)
    ;[523.25, 783.99].forEach((f, i) => { const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(a.currentTime + i * .16); o.stop(a.currentTime + 1.2) })
    g.gain.setValueAtTime(.12, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + 1.2)
    setTimeout(() => a.close(), 1500)
  } catch { /* sound is optional */ }
}
export const currentEvent = (s: State) => eventsOn(s.events, today()).find(e => nowMin() >= e.start && nowMin() < e.start + e.len)
export { diffDays }
