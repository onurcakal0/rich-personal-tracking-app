export const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const today = () => iso(new Date())
export const parseISO = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const addDays = (s: string, n: number) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d) }
/** 0 = Pazartesi … 6 = Pazar */
export const dow = (s: string) => (parseISO(s).getDay() + 6) % 7
export const weekStart = (s: string) => addDays(s, -dow(s))
export const week = (s: string) => Array.from({ length: 7 }, (_, i) => addDays(weekStart(s), i))
export const lastDays = (n: number, end = today()) => Array.from({ length: n }, (_, i) => addDays(end, i - n + 1))
export const diffDays = (a: string, b: string) => Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 864e5)
export const fmt = (s: string, o: Intl.DateTimeFormatOptions) => parseISO(s).toLocaleDateString('tr-TR', o)
export const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']
export const DAYS_LONG = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']
export const hm = (min: number) => `${pad(Math.floor(min / 60) % 24)}:${pad(Math.round(min % 60))}`
export const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); return (h || 0) * 60 + (m || 0) }
export const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() }
export const relDay = (s: string) => {
  const d = diffDays(today(), s)
  return d === 0 ? 'Bugün' : d === 1 ? 'Yarın' : d === -1 ? 'Dün' : d > 1 && d < 7 ? DAYS_LONG[dow(s)] : fmt(s, { day: 'numeric', month: 'short' })
}
export const nf = (n: number, d = 0) => n.toLocaleString('tr-TR', { maximumFractionDigits: d })
export const uid = () => Math.random().toString(36).slice(2, 10)
export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
/** Accepts both "72,5" and "72.5". */
export const num = (s: string) => { const n = parseFloat(String(s).replace(',', '.')); return Number.isFinite(n) ? n : 0 }
