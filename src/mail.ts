import { create } from 'zustand'
import { ask, isNative } from './bridge'
import { headers, text, word } from './lib/mime'
import { fold } from './lib/foods'

export type Raw = { meta: string; head: string; text: string }
export type Mail = { id: string; from: string; addr: string; subject: string; body: string; at: number; unread: boolean; cat: string; why: string[]; score: number }
const CATS: [string, RegExp][] = [
  ['Güvenlik', /guvenlik uyari|sifre|dogrulama kod|security alert|password|yeni (bir )?(cihaz|oturum)|new sign-?in|verify your/],
  ['Okul', /sinav|odev|\bvize\b|\bbut(unleme)?\b|universite|ogrenci|\bders (kay|prog|not)|transkript|danisman|\.edu\b/],
  ['Ödeme', /fatura|son odeme|odeme(niz|n)? (al|bas|bek|yap)|ekstre|\bborc|invoice|payment (due|fail|received)|makbuz|\breceipt\b/],
  ['Randevu', /randevu|toplanti|\bmeeting\b|davet(iye)?|invitation|rezervasyon|\bbilet/],
  ['İş', /basvuru|mulakat|interview|is teklifi|\bstaj|ozgecmis/],
  ['Kargo', /kargo|teslim(at| edil)|siparis(in|iniz)|shipped|out for delivery/],
]
const URGENT = /\bacil\b|son (gun|tarih|saat|odeme)|bugun son|gecik|action required|urgent|deadline|\bdue\b|onayiniz|suresi dol/

/** Plain rules, no outside service: each point has a reason the reader can see. */
export function rate(r: Raw): Mail {
  const h = headers(r.head), f = word(h.from ?? ''), m = f.match(/^\s*"?([^"<]*)"?\s*<([^>]+)>/), addr = (m?.[2] ?? f).trim().toLowerCase(), from = m?.[1].trim() || addr
  const subject = word(h.subject ?? '') || '(konu yok)', body = text(r.text, h['content-type'], h['content-transfer-encoding']).slice(0, 400), all = fold(`${subject} ${body.slice(0, 260)} ${addr}`)
  const msg = r.meta.match(/X-GM-MSGID (\d+)/)?.[1] ?? r.meta.match(/UID (\d+)/)?.[1] ?? subject, unread = !/\\Seen/i.test(r.meta), why: string[] = []
  let score = 0
  const cat = CATS.find(([, x]) => x.test(all))?.[0] ?? '', bulk = !!h['list-unsubscribe'], robot = /no-?reply|donotreply|notification|bildirim|newsletter|marketing/.test(addr)
  if (/\\\\?Starred|\\Flagged/i.test(r.meta)) { score += 4; why.push('yıldızlı') }
  if (/\\\\?Important/i.test(r.meta)) { score += 2; why.push('Gmail önemli dedi') }
  if (cat) { score += 2; why.push(cat.toLocaleLowerCase('tr')) }
  if (URGENT.test(all)) { score += 2; why.push('zamanı kısıtlı') }
  if (!bulk && !robot) { score += 2; why.push('bir kişiden') }
  if (/^(re|ynt|yan):/i.test(subject)) { score += 1; why.push('sana yanıt') }
  if (bulk) score -= 2
  const at = Date.parse(h.date ?? '')
  return { id: msg, from, addr, subject, body, at: Number.isFinite(at) ? at : Date.now(), unread, cat: cat || (!bulk && !robot ? 'Kişisel' : 'Diğer'), why, score }
}
export const THRESHOLD = 4
export const hex = (id: string) => { try { return BigInt(id).toString(16) } catch { return '' } }

export const useMail = create<{ user: string | null; list: Mail[]; state: 'idle' | 'load'; err: string; at: number }>()(() => ({ user: null, list: [], state: 'idle', err: '', at: 0 }))
export async function refresh() {
  const s = useMail.getState(); if (!s.user || s.state === 'load') return
  useMail.setState({ state: 'load', err: '' })
  try { const l = await ask<Raw[]>('mailFetch'); useMail.setState({ list: l.map(rate).sort((a, b) => b.at - a.at), at: Date.now() }) }
  catch (e) { useMail.setState({ err: (e as Error).message }) }
  useMail.setState({ state: 'idle' })
}
export async function connect(user: string) {
  useMail.setState({ err: '', state: 'load' })
  try { const ok = await ask<boolean>('mailConnect', { user }); useMail.setState({ state: 'idle' }); if (ok) await status() } catch (e) { useMail.setState({ err: (e as Error).message, state: 'idle' }) }
}
export const forget = async () => { await ask('mailForget'); useMail.setState({ user: null, list: [], err: '' }) }
export const openMail = (m: Mail) => ask('openURL', { url: `https://mail.google.com/mail/?authuser=${encodeURIComponent(useMail.getState().user ?? '')}#all/${hex(m.id)}` })
const status = async () => { const r = await ask<{ user: string | null }>('mailStatus'); useMail.setState({ user: r.user }); if (r.user) await refresh() }
if (isNative && location.hash !== '#weekly') { status().catch(() => {}); setInterval(() => { if (!document.hidden) refresh() }, 10 * 60000) }
