import { dayOf, eventsOn, type State } from '../store'
import { addDays, today } from './date'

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
export const recordDays = (s: State) => [...new Set([...Object.keys(s.days), ...Object.keys(s.journal), ...s.habits.flatMap(h => Object.keys(h.log)), ...s.tasks.flatMap(t => t.doneAt ? [t.doneAt] : []), ...s.events.flatMap(e => Object.keys(e.done)), ...s.workouts.map(w => w.date), ...s.activities.map(a => a.date), ...s.meals.map(m => m.date), ...s.challenges.flatMap(c => Object.keys(c.log)), ...s.money.map(m => m.date), ...s.measures.map(m => m.id), ...Object.keys(s.git), ...s.pitems.flatMap(p => p.at ? [p.at] : [])])]

export type Quest = { id: string; t: string; xp: number; pct: number; go: string }
/** Today's missions, drawn from what this person actually uses. */
export function quests(s: State): Quest[] {
  const d = today(), x = dayOf(s, d), p = s.profile, q: Quest[] = [], h = s.habits
  if (h.length) q.push({ id: 'h', t: h.length > 1 ? `${h.length} alışkanlığı tamamla` : h[0].title, xp: h.length * 10, pct: h.filter(y => y.log[d]).length / h.length, go: 'today' })
  const wd = (new Date().getDay() + 6) % 7, day = s.program.days.find(y => y.dow === wd)
  q.push(day ? { id: 's', t: `${day.name} antrenmanı`, xp: 80, pct: s.workouts.some(w => w.date === d) ? 1 : 0, go: 'sport' } : { id: 's', t: '20 dakika hareket et', xp: 24, pct: Math.min(1, s.activities.filter(a => a.date === d).reduce((a, b) => a + b.mins, 0) / 20), go: 'sport' })
  const ts = s.tasks.filter(t => t.doneAt === d && t.done).length; q.push({ id: 't', t: '3 görev bitir', xp: 45, pct: Math.min(1, ts / 3), go: 'week' })
  q.push({ id: 'w', t: `${p.water} bardak su`, xp: 10, pct: Math.min(1, x.water / p.water), go: 'food' }, { id: 'f', t: '25 dakika odaklan', xp: 13, pct: Math.min(1, x.focus / 25), go: 'today' }, { id: 'j', t: 'Günlüğe yaz', xp: 15, pct: s.journal[d]?.body ? 1 : 0, go: 'diary' })
  if (s.courses.some(c => c.topics.some(t => !t.done))) q.push({ id: 'c', t: 'Bir konu bitir', xp: 20, pct: s.courses.some(c => c.topics.some(t => t.at === d && t.done)) ? 1 : 0, go: 'courses' })
  if (s.gitFrom) q.push({ id: 'g', t: 'Bugün bir commit at', xp: 16, pct: s.git[d] ? 1 : 0, go: 'projects' })
  return q
}
