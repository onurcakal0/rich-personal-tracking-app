import { addDays, dow, today, iso, pad } from './date'

export type Parsed =
  | { kind: 'event'; title: string; date: string; start: number; len: number; days: number[] }
  | { kind: 'task'; title: string; date: string | null; prio: number }
  | { kind: 'money'; title: string; amount: number; dir: 'in' | 'out' }

const DAY: Record<string, number> = {
  pzt: 0, pazartesi: 0, pazartesileri: 0, sal: 1, salı: 1, salıları: 1, çar: 2, çarşamba: 2, çarşambaları: 2, per: 3, perşembe: 3, perşembeleri: 3,
  cum: 4, cuma: 4, cumaları: 4, cmt: 5, cumartesi: 5, cumartesileri: 5, paz: 6, pazar: 6, pazarları: 6,
}
const MONTH = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık']
const INCOME = ['maaş', 'burs', 'harçlık', 'gelir', 'geldi', 'kazandım', 'iade']
const strip = (w: string) => w.replace(/['’](?:de|da|te|ta|e|a|ye|ya|den|dan|ten|tan)$/, '').replace(/[,;]$/, '')

/** Understands one Turkish line: "her pzt çar 19:00 spor", "yarın saat 4 dişçi 45 dk", "250 tl market". */
export function parse(line: string): Parsed | null {
  const src = line.trim()
  if (!src) return null
  const words = src.split(/\s+/)
  const low = words.map(w => strip(w.toLocaleLowerCase('tr')))
  const used = new Set<number>()

  for (let i = 0; i < low.length; i++) {
    const m = low[i].match(/^((?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?)(tl|₺|lira)?$/)
    if (m && (m[2] || ['tl', '₺', 'lira'].includes(low[i + 1]))) {
      const amount = parseFloat(m[1].replace(/\.(?=\d{3})/g, '').replace(',', '.'))
      const rest = words.filter((_, k) => k !== i && !(k === i + 1 && !m[2])).join(' ')
      return { kind: 'money', amount, title: cap(rest) || 'Harcama', dir: low.some(w => INCOME.includes(w)) ? 'in' : 'out' }
    }
  }

  let date: string | null = null, start: number | null = null, len = 60, prio = 0
  let days: number[] = []
  const t = today()
  const every = low.findIndex(w => w === 'her' || w === 'hergün')
  low.forEach((w, i) => {
    if (used.has(i)) return
    if (w === 'hergün' || (w === 'her' && low[i + 1] === 'gün')) { days = [0, 1, 2, 3, 4, 5, 6]; used.add(i); if (w === 'her') used.add(i + 1) }
    else if (w === 'her' && low[i + 1] in DAY) used.add(i)
    else if (w === 'hafta' && low[i + 1] === 'içi') { days = [0, 1, 2, 3, 4]; used.add(i).add(i + 1); if (every === i - 1) used.add(every) }
    else if (w === 'hafta' && low[i + 1] === 'sonu') { days = [5, 6]; used.add(i).add(i + 1); if (every === i - 1) used.add(every) }
    else if (w === 'bugün') { date = t; used.add(i) }
    else if (w === 'yarın') { date = addDays(t, 1); used.add(i) }
    else if (w === 'öbür' && low[i + 1] === 'gün') { date = addDays(t, 2); used.add(i).add(i + 1) }
    else if (w in DAY) {
      if ((every >= 0 && every < i) || /ları$|leri$/.test(w)) days.push(DAY[w])
      else date = addDays(t, (DAY[w] - dow(t) + 7) % 7 || 7)
      used.add(i)
      if (low[i + 1] === 'günü') used.add(i + 1)
    }
    else if (/^\d{1,2}$/.test(w) && MONTH.includes(low[i + 1])) {
      const now = new Date(), d = new Date(now.getFullYear(), MONTH.indexOf(low[i + 1]), +w)
      if (iso(d) < t) d.setFullYear(d.getFullYear() + 1)
      date = iso(d); used.add(i).add(i + 1)
    }
    else if (/^\d{1,2}[:.]\d{2}$/.test(w)) {
      const [h, m] = w.split(/[:.]/).map(Number)
      if (h < 24 && m < 60) { start = h * 60 + m; used.add(i); if (low[i - 1] === 'saat') used.add(i - 1) }
    }
    else if (w === 'saat' && /^\d{1,2}$/.test(low[i + 1] || '') && +low[i + 1] < 24) { start = bare(+low[i + 1], low); used.add(i).add(i + 1) }
    else if (/^\d{1,2}$/.test(w) && +w < 24 && /['’](?:de|da|te|ta)$/i.test(words[i])) { start = bare(+w, low); used.add(i) }
    else if (/^\d+$/.test(w) && ['dk', 'dakika'].includes(low[i + 1])) { len = +w; used.add(i).add(i + 1) }
    else if (/^\d+(,\d)?$/.test(w) && ['sa', 'saat', 'saatlik'].includes(low[i + 1]) && !/^\d{1,2}$/.test(low[i + 2] || '')) { len = parseFloat(w.replace(',', '.')) * 60; used.add(i).add(i + 1) }
    else if (/^!+$/.test(w)) { prio = Math.min(3, w.length); used.add(i) }
  })
  const title = cap(words.filter((_, i) => !used.has(i)).join(' ')) || cap(src)
  if (start !== null || days.length) {
    days = [...new Set(days)].sort()
    let d = date ?? t
    if (days.length) while (!days.includes(dow(d))) d = addDays(d, 1)
    return { kind: 'event', title, date: d, start: start ?? 540, len: Math.max(15, Math.min(len, 720)), days }
  }
  return { kind: 'task', title, date, prio }
}
/** "saat 4" means 16:00 unless the line says morning. */
const bare = (h: number, low: string[]) => (h >= 1 && h <= 6 && !low.includes('sabah') ? h + 12 : h) * 60
const cap = (s: string) => s ? s[0].toLocaleUpperCase('tr') + s.slice(1) : ''
export const label = (p: Parsed) => p.kind === 'event' ? `${pad(Math.floor(p.start / 60))}:${pad(p.start % 60)}` : ''
