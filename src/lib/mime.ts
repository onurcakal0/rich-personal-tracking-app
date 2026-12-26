/* Strings arrive as latin1: one char per byte. */
const bytes = (s: string) => Uint8Array.from(s, c => c.charCodeAt(0) & 255)
const dec = (b: Uint8Array, cs: string) => { try { return new TextDecoder(cs || 'utf-8').decode(b) } catch { return new TextDecoder().decode(b) } }
const qp = (s: string, word = false) => (word ? s.replace(/_/g, ' ') : s.replace(/=\r?\n/g, '')).replace(/=([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
const b64 = (s: string) => { const c = s.replace(/[^A-Za-z0-9+/]/g, ''); try { return atob(c.length % 4 === 1 ? c.slice(0, -1) : c) } catch { return '' } }

export const headers = (raw: string) => { const h: Record<string, string> = {}; for (const l of raw.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) { const i = l.indexOf(':'); if (i > 0) h[l.slice(0, i).toLowerCase()] = l.slice(i + 1).trim() } return h }
export const word = (s: string) => {
  const t = s.replace(/(=\?[^?]+\?[bq]\?[^?]*\?=)\s+(?==\?)/gi, '$1')
  const parts = t.replace(/((?:=\?[^?]+\?[bq]\?[^?]*\?=)+)/gi, run => {
    /* neighbours may split one UTF-8 character, so join bytes first */
    const w = [...run.matchAll(/=\?([^?]+)\?([bq])\?([^?]*)\?=/gi)]
    return dec(bytes(w.map(m => m[2].toLowerCase() === 'b' ? b64(m[3]) : qp(m[3], true)).join('')), w[0][1].toLowerCase())
  })
  return parts === t && /[\x80-\xff]/.test(t) ? dec(bytes(t), 'utf-8') : parts
}
const ENT: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", zwnj: '', shy: '' }
const strip = (h: string) => h.replace(/<(style|script|head|title)[\s\S]*?(<\/\1>|$)/gi, ' ').replace(/<!--[\s\S]*?(-->|$)/g, ' ').replace(/<[^>]*(>|$)/g, ' ').replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => { const c = parseInt(n, x ? 16 : 10); return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : '' }).replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
const tidy = (s: string) => s.replace(/https?:\/\/\S+/g, '').replace(/[\u200b-\u200f\u034f\ufeff\u00ad]/g, '').replace(/\s+/g, ' ').trim()

/** Readable text from a possibly cut-off MIME body. */
export function text(body: string, type = '', enc = '', depth = 0): string {
  const bnd = type.match(/boundary="?([^";]+)"?/i)?.[1]
  if (bnd && depth < 5) {
    const parts = body.split('--' + bnd).slice(1).filter(p => !p.startsWith('--')).map(p => { const i = p.search(/\r?\n\r?\n/); const h = headers(p.slice(0, i < 0 ? 0 : i).trim()); return { t: h['content-type'] ?? 'text/plain', e: h['content-transfer-encoding'] ?? '', b: i < 0 ? '' : p.slice(i).trimStart() } })
    const best = parts.find(p => /^text\/plain/i.test(p.t)), plain = best && text(best.b, best.t, best.e, depth + 1)
    if (plain && plain.length > 20) return plain
    const p = parts.find(p => /^multipart/i.test(p.t)) ?? parts.find(p => /^text\/html/i.test(p.t)); return (p && text(p.b, p.t, p.e, depth + 1)) || plain || ''
  }
  if (type && !/^text\//i.test(type)) return ''
  const e = enc.toLowerCase(), raw = e.includes('base64') ? b64(body) : e.includes('quoted') ? qp(body) : body
  const s = dec(bytes(raw), type.match(/charset="?([^";\s]+)"?/i)?.[1]?.toLowerCase() ?? 'utf-8').replace(/\ufffd+$/, '')
  return tidy(/html/i.test(type) || /^\s*</.test(s) ? strip(s) : s)
}
