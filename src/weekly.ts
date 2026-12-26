import { useS, dayOf, eventsOn, intake, targets, volume, goalPct, nextExam, courseMath, challengeState, type State } from './store'
import { dayXP, level, titleOf, totalXP } from './lib/xp'
import { ask, isMac } from './bridge'
import { addDays, week, weekStart, today, fmt, nf, diffDays, dow, DAYS_LONG } from './lib/date'

export type Row = { title: string; big: string; text: string }
const MOOD = ['', 'kötü', 'düşük', 'idare eder', 'iyi', 'harika']
const avg = (l: number[]) => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0

/** One short line per panel for the week that starts on `mon`. Panels with no records are left out. */
export function summary(s: State, mon: string): { days: string[]; rows: Row[]; best: string } {
  const days = week(mon), prev = week(addDays(mon, -7)), D = days.map(d => dayOf(s, d)), rows: Row[] = []
  const add = (title: string, big: string, text: string) => rows.push({ title, big, text })
  const inW = (d?: string) => !!d && d >= days[0] && d <= days[6], pick = (k: 'water' | 'sleep' | 'focus' | 'pages' | 'mood' | 'energy') => D.map(d => d[k]).filter(Boolean)
  const wx = days.reduce((a, d) => a + (d === today() ? dayXP(s, d).xp : s.xpLog[d] ?? 0), 0), lv = level(totalXP(s)).lv; if (wx) add('Seviye', `${lv}. seviye, ${titleOf(lv)}`, `Bu hafta ${nf(wx)} XP topladın. Zincirin ${dayXP(s, today()).chain} gün.`)
  const doneT = s.tasks.filter(t => t.done && inW(t.doneAt)), late = s.tasks.filter(t => !t.done && t.date && t.date <= days[6])
  if (doneT.length || late.length) add('Görevler', `${doneT.length} bitti`, late.length ? `${late.length} görev açık kaldı: ${late.slice(0, 3).map(t => t.title).join(', ')}.` : 'Açık kalan yok.')
  const ev = days.flatMap(d => eventsOn(s.events, d).map(e => !!e.done[d])); if (ev.length) add('Takvim', `${ev.filter(Boolean).length}/${ev.length}`, 'plan tamamlandı.')
  const hb = s.habits.map(h => ({ t: h.title, n: days.filter(d => h.log[d]).length })), ht = hb.reduce((a, h) => a + h.n, 0)
  if (ht) { const top = [...hb].sort((a, b) => b.n - a.n); add('Alışkanlıklar', `%${Math.round(ht / (hb.length * 7) * 100)}`, `En düzenlisi ${top[0].t} (${top[0].n}/7).${top.length > 1 && top.at(-1)!.n < top[0].n ? ` En çok aksayan ${top.at(-1)!.t} (${top.at(-1)!.n}/7).` : ''}`) }
  const wo = s.workouts.filter(w => inW(w.date)), wp = s.workouts.filter(w => prev.includes(w.date)); if (wo.length || s.program.days.length) { const v = wo.reduce((a, w) => a + volume(w), 0), pv = wp.reduce((a, w) => a + volume(w), 0); add('Spor', `${wo.length} antrenman`, `${wo.reduce((a, w) => a + w.sets.length, 0)} set${v ? `, ${nf(v)} kg hacim` : ''}.${pv && v ? ` Geçen haftaya göre %${nf(Math.abs((v - pv) / pv * 100))} ${v >= pv ? 'fazla' : 'az'}.` : ''}`) }
  const kc = days.map(d => intake(s.meals, d)).filter(x => x.k > 0), tg = targets(s.profile); if (kc.length) add('Beslenme', `${nf(avg(kc.map(x => x.k)))} kcal`, `günlük ortalama (${kc.length} gün kayıtlı), hedef ${nf(tg.k)}. Protein ortalaması ${nf(avg(kc.map(x => x.p)))} g.`)
  const w = pick('water'); if (w.length) add('Su', `${nf(avg(w), 1)} bardak`, `günlük ortalama. ${w.filter(x => x >= s.profile.water).length} gün hedefe ulaştın.`)
  const sl = pick('sleep'); if (sl.length) add('Uyku', `${nf(avg(sl), 1)} saat`, `gecelik ortalama, hedef ${nf(s.profile.sleep, 1)}.`)
  const f = pick('focus'); if (f.length) add('Odak', `${nf(f.reduce((a, b) => a + b, 0) / 60, 1)} saat`, `${f.length} günde toplam.`)
  const mo = pick('mood'), en = pick('energy'); if (mo.length) add('Ruh hali', MOOD[Math.round(avg(mo))], `genel ortalaman${en.length ? `, enerji 5 üzerinden ${nf(avg(en), 1)}` : ''}.`)
  const p = pick('pages'); if (p.length) add('Okuma', `${p.reduce((a, b) => a + b, 0)} sayfa`, s.book.title ? `${s.book.title}.` : 'bu hafta.')
  const jr = days.filter(d => s.journal[d]?.body || s.journal[d]?.title), ln = D.map(d => d.line).filter(Boolean); if (jr.length || ln.length) add('Günlük', `${jr.length} sayfa`, ln.length ? `Haftadan bir satır: “${ln.at(-1)}”` : 'yazdın.')
  const mn = s.money.filter(m => inW(m.date)), out = mn.filter(m => m.dir === 'out').reduce((a, m) => a + m.amount, 0), inn = mn.filter(m => m.dir === 'in').reduce((a, m) => a + m.amount, 0)
  if (mn.length) { const c = Object.entries(mn.filter(m => m.dir === 'out').reduce<Record<string, number>>((a, m) => { a[m.cat] = (a[m.cat] ?? 0) + m.amount; return a }, {})).sort((a, b) => b[1] - a[1])[0]; add('Bütçe', `${nf(out)} ₺ gider`, `${inn ? `${nf(inn)} ₺ gelir. ` : ''}${c ? `En çok ${c[0]}: ${nf(c[1])} ₺.` : ''}`) }
  const cl = s.courses.filter(c => c.status !== 'Geçtim'); if (cl.length) { const x = nextExam(s)[0], m = x && courseMath(x); add('Dersler', `${cl.filter(c => c.status === 'Kaldım').length} kalan`, x ? `İlk sınav ${x.name}, ${diffDays(today(), x.examDate!)} gün sonra.${m?.need ? ` Geçmek için ${Math.ceil(m.need)} gerekiyor.` : ''}` : 'Yaklaşan sınav girilmemiş.') }
  const ch = s.challenges.filter(c => !c.doneAt || inW(c.doneAt)); if (ch.length) add('Meydan okuma', `${ch.length}`, ch.map(c => `${c.title}: ${challengeState(c).n}/${c.days}`).join(', ') + '.')
  if (s.streaks.length) add('Uzak dur', `${Math.max(...s.streaks.map(x => diffDays(x.start, today())))} gün`, s.streaks.map(x => `${x.title}: ${diffDays(x.start, today())} gün`).join(', ') + '.')
  const gc = days.reduce((a, d) => a + (s.git[d] ?? 0), 0), pd = s.pitems.filter(p => p.done && inW(p.at)), po = s.pitems.filter(p => !p.done && p.kind !== 'note').length; if (gc || pd.length || po) add('Projeler', `${gc} commit`, `${pd.length} proje işi bitti, ${po} açık.${pd.length ? ` Son biten: ${pd[0].t}.` : ''}`)
  const g = s.areas.flatMap(a => a.goals); if (g.length) add('2027 hedefleri', `%${Math.round(avg(g.map(goalPct)) * 100)}`, `${g.length} hedefin ortalaması.`)
  const score = days.map(d => doneT.filter(t => t.doneAt === d).length + s.habits.filter(h => h.log[d]).length + eventsOn(s.events, d).filter(e => e.done[d]).length), mx = Math.max(...score)
  return { days, rows, best: mx > 0 ? DAYS_LONG[score.indexOf(mx)] : '' }
}

const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
/** Inline styles only: mail apps drop stylesheets. Everything typed by the user goes through esc(). */
export function mailBody(s: State, mon: string) {
  const { days, rows, best } = summary(s, mon), n = s.profile.name, d = (k: string) => fmt(k, { day: 'numeric', month: 'long' })
  const cell = (r: Row) => `<tr><td style="padding:14px 0;border-top:1px solid #dcd6cd;vertical-align:top;width:150px;color:#6b625a;font-size:15px">${esc(r.title)}</td><td style="padding:14px 0;border-top:1px solid #dcd6cd;font-size:15px;line-height:1.5;color:#4a433d"><b style="display:block;font-size:21px;line-height:1.25;color:#1b1714">${esc(r.big)}</b>${esc(r.text)}</td></tr>`
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#f6f3ef;border-radius:22px"><tr><td style="padding:34px 32px 10px"><div style="font:400 22px/1 Menlo,Consolas,monospace;letter-spacing:7px;color:#161210">RICH</div><h1 style="margin:26px 0 6px;font-size:30px;line-height:1.15;color:#1b1714">Haftanı şu şekilde geçirdin${n ? `, ${esc(n)}` : ''}</h1><p style="margin:0 0 20px;color:#6b625a;font-size:16px">${d(days[0])} – ${d(days[6])}${best ? `. En dolu günün ${best}.` : ''}</p></td></tr><tr><td style="padding:0 32px 26px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.length ? rows.map(cell).join('') : '<tr><td style="padding:14px 0;font-size:16px;color:#4a433d">Bu hafta kayıt yok. Yeni hafta temiz sayfa.</td></tr>'}</table></td></tr></table></td></tr></table>`
}
export const html = (s: State, mon: string) => `<!doctype html><html lang="tr"><body style="margin:0;background:#dedad3;padding:28px 12px;font-family:-apple-system,'Helvetica Neue',Arial,sans-serif">${mailBody(s, mon)}</body></html>`

/** The most recent week whose Sunday 20:00 has passed. */
export const dueWeek = (now = new Date()) => { const t = today(), closed = dow(t) === 6 && now.getHours() >= 20; return closed ? weekStart(t) : addDays(weekStart(t), -7) }
export const sendWeek = (mon: string, locked: boolean) => { const s = useS.getState(); return ask<'sent' | 'already'>('mailSend', { to: s.weekly.to, subject: 'Haftanın özeti', html: html(s, mon), ...(locked ? { key: mon } : {}) }) }
/** Sends if switched on and that week closed after it was switched on. The Mac side guarantees one mail per week. */
export async function sendIfDue() {
  const { weekly } = useS.getState(), mon = dueWeek()
  if (!isMac || !weekly.on) return
  const end = new Date(`${addDays(mon, 6)}T20:00:00`)
  if (end.getTime() < Date.parse(weekly.since)) return
  return sendWeek(mon, true)
}
