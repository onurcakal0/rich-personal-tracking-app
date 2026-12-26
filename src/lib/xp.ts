import { dayOf, eventsOn, intake, type State } from '../store'
import { addDays, today } from './date'
import { SOURCE, isOn, readQuest, type Quest, type Read } from './quest'

export type Attr = 'Beden' | 'Zihin' | 'Okul' | 'Düzen' | 'İrade' | 'Para' | 'Üretim'
export const ATTRS: Attr[] = ['Beden', 'Zihin', 'Okul', 'Düzen', 'İrade', 'Para', 'Üretim']
export type Gain = { a: Attr; t: string; xp: number }
export const CHAIN_MIN = 30

const run = (log: Record<string, true>, d: string) => { let n = 0; while (n < 400 && log[d]) { n++; d = addDays(d, -1) } return n }
/** Everything worth XP on one day. Read from the records themselves, so undo, edits and sync can never double count. */
export function gains(s: State, d: string): Gain[] {
  const out: Gain[] = [], add = (a: Attr, t: string, xp: number) => { if (xp > 0) out.push({ a, t, xp: Math.round(xp) }) }, x = dayOf(s, d), p = s.profile
  for (const h of s.habits) if (h.log[d]) { const n = run(h.log, d); add('İrade', n > 1 ? `${h.title}, ${n}. gün zinciri` : h.title, 10 + Math.min(10, n - 1)) }
  for (const t of s.tasks) if (t.done && t.doneAt === d) add(/ders|sınav|ödev|okul/i.test(t.title + t.list) ? 'Okul' : 'Düzen', t.title, 15 + t.prio * 5)
  for (const e of eventsOn(s.events, d)) if (e.done[d]) add(s.courses.some(c => e.title.startsWith(c.name)) ? 'Okul' : 'Düzen', e.title, 10 + Math.min(15, Math.floor(e.len / 30) * 3))
  x.top.forEach(t => t.t && t.d && add('Düzen', `İlk 3: ${t.t}`, 20))
  for (const c of s.challenges) { if (c.log[d]) add('İrade', c.title, 10 + c.level * 5); if (c.doneAt === d) add('İrade', `${c.title} madalyası`, c.days * 6) }
  for (const k of s.streaks) if (k.start < d) add('İrade', `${k.title}: temiz gün`, 5)
  for (const w of s.workouts) if (w.date === d) add('Beden', w.name, 50 + Math.min(50, w.sets.length * 2))
  for (const v of s.activities) if (v.date === d) add('Beden', v.name, Math.min(60, 10 + v.mins * .7))
  if (x.water >= p.water) add('Beden', 'Su hedefi', 10)
  if (x.sleep >= p.sleep - .5 && x.sleep <= p.sleep + 2) add('Beden', 'İyi uyku', 15)
  const meals = new Set(s.meals.filter(m => m.date === d).map(m => m.meal)).size; if (meals) add('Beden', `${meals} öğün kaydı`, meals * 4)
  const sup = s.supps.filter(q => q.log[d]).length; if (sup) add('Beden', 'Takviyeler', Math.min(9, sup * 3))
  if (s.measures.some(m => m.id === d)) add('Beden', 'Ölçü alındı', 10)
  if (x.focus) add('Zihin', `${x.focus} dakika odak`, Math.min(80, x.focus * .5))
  if (x.pages) add('Zihin', `${x.pages} sayfa`, Math.min(30, x.pages * .8))
  if (x.breath) add('Zihin', `${x.breath} dakika nefes`, Math.min(20, x.breath * 5))
  const j = s.journal[d]; if (j?.body || j?.title) add('Zihin', 'Günlük', 15 + Math.min(15, Math.floor((j.body.trim().split(/\s+/).length) / 20)))
  if (x.line) add('Zihin', 'Günden bir satır', 5); if (x.mood) add('Zihin', 'Ruh hali', 3)
  for (const c of s.courses) { for (const t of c.topics) if (t.done && t.at === d) add('Okul', `${c.name}: ${t.t}`, 20); if (c.passedAt === d) add('Okul', `${c.name} geçildi`, 300) }
  for (const ar of s.areas) for (const g of ar.goals) { for (const t of g.steps) if (t.done && t.at === d) add(goalAttr(ar.title), `${g.title}: ${t.t}`, 30); if (g.doneAt === d) add(goalAttr(ar.title), `2027 hedefi: ${g.title}`, 250) }
  const gc = s.git[d] ?? 0; if (gc) add('Üretim', `${gc} commit`, Math.min(80, 10 + gc * 6))
  for (const q of s.pitems) if (q.done && q.at === d) add('Üretim', `${s.projects.find(y => y.id === q.project)?.name ?? 'Proje'}: ${q.t}`, q.kind === 'goal' ? 60 : 15 + q.prio * 5)
  /* A mission ticked by hand earns its XP. One read from records only adds what those records did not give already. */
  for (const q of s.quests) {
    const r = readQuest(q)
    if (!r.kind) { if (q.log[d]) add(r.a, q.t, q.log[d]) }
    else if (d >= q.from && isOn(q, d)) { const [pct, given] = progress(s, r, d); if (pct >= 1) add(r.a, `Görev: ${q.t}`, questXP(s, q) - Math.round(given)) }
  }
  const mo = s.money.filter(m => m.date === d).length; if (mo) add('Para', `${mo} para kaydı`, Math.min(12, mo * 3))
  return out
}
const goalAttr = (t: string): Attr => /spor|beden|sağlık/i.test(t) ? 'Beden' : /okul|ders/i.test(t) ? 'Okul' : /para|kariyer|iş/i.test(t) ? 'Para' : 'İrade'
export const sum = (g: Gain[]) => g.reduce((a, x) => a + x.xp, 0)

/** Days in a row that reached CHAIN_MIN, counting `d` only if it did. */
export const chainAt = (s: State, d: string, base: number) => { let n = base >= CHAIN_MIN ? 1 : 0, k = addDays(d, -1); while ((s.xpLog[k] ?? 0) >= CHAIN_MIN) { n++; k = addDays(k, -1) } return n }
export function dayXP(s: State, d: string) {
  const g = gains(s, d), base = sum(g), chain = chainAt(s, d, base), bonus = base >= CHAIN_MIN && chain > 1 ? Math.min(50, chain * 5) : 0
  if (bonus) g.push({ a: 'İrade', t: `${chain} günlük zincir`, xp: bonus })
  return { g, xp: base + bonus, chain }
}
/** Closed days are frozen in xpLog and never go down; today is always live. */
export const totalXP = (s: State) => { const t = today(); let n = dayXP(s, t).xp; for (const d in s.xpLog) if (d < t) n += s.xpLog[d]; return n }
export const freeze = (s: State, days: string[]) => { const t = today(), out: [string, number][] = []; for (const d of days.sort()) if (d < t) { const x = dayXP({ ...s, xpLog: { ...s.xpLog, ...Object.fromEntries(out) } }, d).xp; if (x > (s.xpLog[d] ?? 0)) out.push([d, x]) } return out }

export const need = (lv: number) => 100 + (lv - 1) * 45
export function level(xp: number) { let lv = 1; while (xp >= need(lv)) { xp -= need(lv); lv++ } return { lv, into: xp, need: need(lv), pct: xp / need(lv) } }

export const TIERS = [
  { n: 'Taş', c: ['#9a9390', '#4c4745'], t: ['Risk Alan', 'Acemi', 'Meraklı', 'Hevesli', 'Deneyen', 'Kıvılcım'] },
  { n: 'Bakır', c: ['#d48a68', '#6e3420'], t: ['Çırak', 'Erkenci', 'Düzenli', 'Kalfa', 'Sözünün Eri', 'Ateşi Yakan'] },
  { n: 'Bronz', c: ['#d2a273', '#6b4420'], t: ['Yolcu', 'İz Süren', 'Tırmanışçı', 'Kararlı', 'Yılmayan', 'Pusula'] },
  { n: 'Demir', c: ['#a9b2bd', '#3c444e'], t: ['Dövüşçü', 'Mızrak', 'Kalkan', 'Akıncı', 'Muhafız', 'Savaşçı'] },
  { n: 'Çelik', c: ['#c9d6e2', '#51657a'], t: ['Zanaatkâr', 'Çelik Bilek', 'Demir İrade', 'Usta', 'Zincir Bozmaz', 'Ustaların Ustası'] },
  { n: 'Gümüş', c: ['#f2f2f5', '#7d8290'], t: ['Öncü', 'Yüzbaşı', 'Stratejist', 'Binbaşı', 'Komutan', 'Fatih'] },
  { n: 'Altın', c: ['#ffe2a0', '#a8701c'], t: ['Düşünür', 'Kâşif', 'Akıl Hocası', 'Mimar', 'Vizyoner', 'Bilge'] },
  { n: 'Yakut', c: ['#ff9db0', '#8c1534'], t: ['Bey', 'Vezir', 'Şehzade', 'Hükümdar', 'Sultan', 'Hakan'] },
  { n: 'Safir', c: ['#b5cdff', '#2b469c'], t: ['Yenilmez', 'Destan', 'Anka', 'Titan', 'Ölümsüz', 'Efsane'] },
  { n: 'Elmas', c: ['#ffffff', '#a9b7dc'], t: ['Doruk', 'Kutup Yıldızı', 'Güneş', 'Çağ Açan', '2027’nin Sahibi', 'RICH'] },
]
export const MAX = 60
export const tierOf = (lv: number) => Math.min(9, Math.floor((lv - 1) / 6))
export const titleOf = (lv: number) => lv > MAX ? `RICH +${lv - MAX}` : TIERS[tierOf(lv)].t[(lv - 1) % 6]
/** XP needed to stand at the start of a level. */
export const startOf = (lv: number) => (lv - 1) * 100 + 45 * ((lv - 1) * (lv - 2)) / 2

/** Lifetime XP per attribute. Older days are read from records, so it may trail the frozen total slightly. */
export function attrs(s: State) {
  const o = Object.fromEntries(ATTRS.map(a => [a, 0])) as Record<Attr, number>
  const days = new Set([...Object.keys(s.xpLog), today()]); days.forEach(d => gains(s, d).forEach(g => { o[g.a] += g.xp }))
  return o
}
export const recordDays = (s: State) => [...new Set([...Object.keys(s.days), ...Object.keys(s.journal), ...s.habits.flatMap(h => Object.keys(h.log)), ...s.tasks.flatMap(t => t.doneAt ? [t.doneAt] : []), ...s.events.flatMap(e => Object.keys(e.done)), ...s.workouts.map(w => w.date), ...s.activities.map(a => a.date), ...s.meals.map(m => m.date), ...s.challenges.flatMap(c => Object.keys(c.log)), ...s.quests.flatMap(q => Object.keys(q.log)), ...s.money.map(m => m.date), ...s.measures.map(m => m.id), ...Object.keys(s.git), ...s.pitems.flatMap(p => p.at ? [p.at] : [])])]

/** What the day's records say about a mission: how far it is, and the XP those records already gave. */
function progress(s: State, r: Read, d: string): [pct: number, given: number] {
  const x = dayOf(s, d), p = s.profile, of = (v: number, n: number) => Math.min(1, v / Math.max(1, n))
  switch (r.kind) {
    case 'habits': return [s.habits.length ? s.habits.filter(h => h.log[d]).length / s.habits.length : 0, s.habits.length * 10]
    case 'move': case 'workout': {
      const w = s.workouts.filter(w => w.date === d), v = s.activities.filter(v => v.date === d), given = w.reduce((a, w) => a + 50 + Math.min(50, w.sets.length * 2), 0) + v.reduce((a, v) => a + Math.min(60, 10 + v.mins * .7), 0)
      return [w.length ? 1 : r.kind === 'move' ? of(v.reduce((a, v) => a + v.mins, 0), r.n) : 0, given]
    }
    case 'tasks': { const l = s.tasks.filter(t => t.done && t.doneAt === d); return [of(l.length, r.n), l.reduce((a, t) => a + 15 + t.prio * 5, 0)] }
    case 'water': return [of(x.water, r.n || p.water), x.water >= p.water ? 10 : 0]
    case 'focus': return [of(x.focus, r.n), Math.min(80, x.focus * .5)]
    case 'journal': return [s.journal[d]?.body ? 1 : 0, 15]
    case 'topic': { const n = s.courses.reduce((a, c) => a + c.topics.filter(t => t.done && t.at === d).length, 0); return [of(n, r.n), n * 20] }
    case 'commit': { const n = s.git[d] ?? 0; return [of(n, r.n), n ? Math.min(80, 10 + n * 6) : 0] }
    case 'pages': return [of(x.pages, r.n), Math.min(30, x.pages * .8)]
    case 'sleep': return [of(x.sleep, r.n), x.sleep >= p.sleep - .5 && x.sleep <= p.sleep + 2 ? 15 : 0]
    case 'breath': return [of(x.breath, r.n), Math.min(20, x.breath * 5)]
    case 'meals': { const n = new Set(s.meals.filter(m => m.date === d).map(m => m.meal)).size; return [of(n, r.n), n * 4] }
    case 'protein': return [of(intake(s.meals, d).p, r.n), 0]
    default: return [0, 0]
  }
}
/** The XP a mission is worth here; the number of habits is only known from the state. */
export const questXP = (s: State, q: Pick<Quest, 't' | 'manual'>) => { const r = readQuest(q); return r.kind === 'habits' ? Math.max(10, s.habits.length * 10) : r.xp }
export type QuestView = { id: string; t: string; xp: number; pct: number; go: string }
/** Today's missions as the user set them. An empty go means it is ticked by hand. */
export function quests(s: State): QuestView[] {
  const d = today()
  return s.quests.filter(q => isOn(q, d)).map(q => { const r = readQuest(q); return { id: q.id, t: q.t, xp: q.log[d] && !r.kind ? q.log[d] : questXP(s, q), pct: r.kind ? progress(s, r, d)[0] : q.log[d] ? 1 : 0, go: r.kind ? SOURCE[r.kind][1] : '' } })
}
