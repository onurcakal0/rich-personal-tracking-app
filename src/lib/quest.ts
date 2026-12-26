import type { Attr } from './xp'
import { fold } from './foods'
import { dow, today } from './date'

/** A mission the user wrote. What it is and what it is worth is read from its text.
    log keeps the XP of the day it was ticked, so a later edit never rewrites the past. */
export type Quest = { id: string; t: string; days: number[]; manual: boolean; from: string; log: Record<string, number> }
export type Kind = 'habits' | 'move' | 'workout' | 'tasks' | 'water' | 'focus' | 'journal' | 'topic' | 'commit' | 'pages' | 'sleep' | 'breath' | 'meals' | 'protein'
/** kind is null when the app has no record to read it from; then it is ticked by hand. */
export type Read = { kind: Kind | null; n: number; a: Attr; xp: number }

export const SOURCE: Record<Kind, [string, string]> = {
  habits: ['alışkanlıklardan', 'today'], move: ['spor kayıtlarından', 'sport'], workout: ['antrenman kaydından', 'sport'], tasks: ['biten görevlerden', 'week'], water: ['su kaydından', 'food'],
  focus: ['odak sayacından', 'today'], journal: ['günlükten', 'diary'], topic: ['ders konularından', 'courses'], commit: ['GitHub’dan', 'projects'], pages: ['okuma kaydından', 'today'],
  sleep: ['uyku kaydından', 'today'], breath: ['nefes egzersizinden', 'today'], meals: ['yemek kaydından', 'food'], protein: ['yemek kaydından', 'food'],
}
const WORD: Record<string, string> = { bir: '1', iki: '2', uc: '3', dort: '4', bes: '5', alti: '6', yedi: '7', sekiz: '8', dokuz: '9', on: '10', yirmi: '20', otuz: '30', kirk: '40', elli: '50', yarim: '0.5', bucuk: '' }
const lim = (n: number, a: number, b: number) => Math.round(Math.min(b, Math.max(a, n)))

/** Reads one line such as "20 sayfa oku", "8 bardak su iç" or "yarım saat İngilizce". */
export function read(text: string): Read {
  const low = text.toLocaleLowerCase('tr')
  const t = ' ' + fold(text).replace(/(\d)\.(?=\d{3}\b)/g, '$1').replace(/(\d),(?=\d)/g, '$1.').replace(/(\d)([a-z])/g, '$1 $2').split(/\s+/).map(w => WORD[w] ?? w).filter(Boolean).join(' ') + ' '
  const num = (unit: string) => { const m = t.match(new RegExp(`(\\d+(?:\\.\\d+)?) (?:${unit})`)); return m ? +m[1] : 0 }
  const has = (r: string) => new RegExp(` (?:${r})`).test(t)
  const hours = num('saat(?:lik)? |sa '), mins = Math.round(num('dk|dakika') + hours * 60), first = +(t.match(/ (\d+(?:\.\d+)?) /)?.[1] ?? 0)
  const no = has('\\S*(?:siz|suz) ') && has('seker|telefon|sosyal|instagram|tiktok|oyun|ekran|kahve') || !first && has('(?:icme|yeme|uyma|yapma|harcama|girme|acma|bakma|oynama|izleme|siparis verme) $')
  const out = (kind: Kind | null, n: number, a: Attr, xp: number, hi = 80): Read => ({ kind, n, a, xp: lim(xp, 5, hi) })

  if (!no) {
    if (has('aliskanlik')) return out('habits', 0, 'İrade', 10)
    if (has('odak|pomodoro')) { const n = mins || num('pomodoro') * 25 || 25; return out('focus', n, 'Zihin', n * .5) }
    if (has('uyu |uyku') && hours) return out('sleep', hours, 'Beden', 15)
    if (has('su ') && (num('bardak') || num('litre|lt ') || has('su ic'))) { const n = Math.round(num('bardak') || num('litre|lt ') * 4); return out('water', n, 'Beden', Math.max(10, n * 1.25), 20) }
    if (has('protein') && num('g |gr |gram')) return out('protein', num('g |gr |gram'), 'Beden', 15)
    if (has('ogun|yediklerimi|yemekleri') && has('kaydet|gir |yaz|isle ')) { const n = lim(num('ogun') || 3, 1, 4); return out('meals', n, 'Beden', n * 4) }
    if (has('gunlu[kg]\\S* (?:yaz|tut|doldur)')) return out('journal', 0, 'Zihin', 15)
    if (has('commit')) { const n = num('commit') || 1; return out('commit', n, 'Üretim', 10 + n * 6) }
    if (has('konu\\S* (?:bitir|tamamla)')) { const n = num('konu') || 1; return out('topic', n, 'Okul', n * 20) }
    if (has('gorev\\S* (?:bitir|tamamla|yap)')) { const n = num('gorev') || 1; return out('tasks', n, 'Düzen', n * 15) }
    if (num('sayfa') && !has('yaz|coz|cikar|cevir|hazirla')) { const n = num('sayfa'); return out('pages', n, 'Zihin', 3 + n * .8, 45) }
    if (has('nefes')) { const n = mins || 1; return out('breath', n, 'Zihin', n * 5, 20) }
    if (mins && has('hareket|spor|egzersiz|yuru|kos(?:u|\\s|m)|bisiklet|yuzme|pilates|yoga|futbol|basket|voleybol|tenis|dans|ip atla|kardiyo|esne')) return out('move', mins, 'Beden', 10 + mins * .7, 60)
    if (has('antrenman|spor yap|spora git|salona git|agirlik')) return out('workout', 0, 'Beden', 50)
  }

  /* No record in the app: the effort is estimated from the text. */
  const push = low.includes('şınav') || (/\d+ sinav/.test(t) && !low.includes('sınav')), rep = push || has('mekik|squat|burpee|barfiks|lunge')
  const km = num('km|kilometre'), step = num('adim')
  const a: Attr = rep || km || step ? 'Beden' : no || has('sigara|alkol|sosyal medya|instagram|tiktok|abur|fast food|kalk |soguk dus|oruc') ? 'İrade'
    : has('kod|yazilim|proje|tasarim|video|icerik|blog|github|leetcode|uygulama') ? 'Üretim' : has('ders|sinav|odev|okul |okula|soru|konu|vize|final|butunleme|universite|matematik|fizik|kimya|tekrar et|not cikar') ? 'Okul'
    : has('para|butce|harcama|biriktir|fatura|yatirim|cv |basvuru|kariyer|linkedin') ? 'Para' : has('oku|kitap|meditasyon|yaz|dil |ingilizce|almanca|kelime|podcast|gitar|piyano|dua|namaz|sukret|satranc|ezberle|ogren') ? 'Zihin'
    : has('spor|kos(?:u|\\s)|yuru|yuz(?:me)? |esne|plank|uyu|uyku|su ic|meyve|sebze|kahvalti|diyet|vitamin|dis |disleri|cilt|yemek|protein|kilo|tarti') ? 'Beden' : 'Düzen'
  if (a === 'İrade' && no) return out(null, 0, a, 20 + Math.min(15, mins * .05))
  if (step) return out(null, step, a, step / 1000 * 3, 60)
  if (km) return out(null, km, a, 10 + km * (has('bisiklet') ? 1.5 : 5))
  if (rep) return out(null, first, a, 8 + (first || 20) * (has('barfiks|burpee') ? 1 : .3), 50)
  if (mins) return out(null, mins, a, a === 'Beden' ? 10 + mins * .7 : 5 + mins * .5)
  if (num('soru')) return out(null, num('soru'), a, 8 + num('soru') * .5, 60)
  if (num('sayfa')) return out(null, num('sayfa'), a, 8 + num('sayfa') * 3, 60)
  if (num('kelime')) return out(null, num('kelime'), a, 8 + num('kelime') * (has('yaz') ? .03 : .5), 50)
  const base = has('proje|sunum|soguk dus|oruc|butun ev|genel temizlik') ? 30 : a === 'İrade' || has('ders|odev|evi |temizl|yemek yap|spor|calis|basvuru|kod|video') ? 20 : has('yatag|yatak|dis |disleri|vitamin|ara |mesaj|su |cilt|bulasik|cop|selam|cicek|tarti') ? 8 : 15
  return out(null, first, a, base + (first > 1 && !has('saat') ? Math.min(20, first * 2) : 0))
}
const memo = new Map<string, Read>()
export const readQuest = (q: Pick<Quest, 't' | 'manual'>): Read => { let r = memo.get(q.t); if (!r) memo.set(q.t, r = read(q.t)); return q.manual ? { ...r, kind: null } : r }
export const isOn = (q: Quest, d: string) => !q.days.length || q.days.includes(dow(d))

/** The list the app used to pick by itself, handed over once. Fixed ids, so both devices start from the same one. */
type Has = { habits?: unknown[]; courses?: { topics: { done: boolean }[] }[]; gitFrom?: string; profile?: { water?: number } }
export const firstQuests = (s: Has): Quest[] => ([
  [s.habits?.length, 'h', 'Bütün alışkanlıkları tamamla'], [1, 's', '20 dakika hareket et'], [1, 't', '3 görev bitir'], [1, 'w', `${s.profile?.water || 8} bardak su iç`], [1, 'f', '25 dakika odaklan'], [1, 'j', 'Günlüğe yaz'],
  [s.courses?.some(c => c.topics.some(t => !t.done)), 'c', 'Bir konu bitir'], [s.gitFrom, 'g', 'Bugün bir commit at'],
] as const).filter(x => x[0]).map(([, id, t]) => ({ id: 'q-' + id, t, days: [], manual: false, from: today(), log: {} }))
export const IDEAS = ['20 sayfa oku', '10.000 adım at', '30 dakika ders çalış', 'Antrenman yap', '8 saat uyu', '50 soru çöz', '20 kelime ezberle', '100 g protein al', 'Şekersiz gün', 'Yatağını topla', '30 dakika İngilizce', '50 şınav çek', '1 saat kod yaz', 'Yediklerimi kaydet', 'Sosyal medyasız gün', 'Erken kalk']
