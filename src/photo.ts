import { useEffect, useState } from 'react'
import { ask, isNative } from './bridge'
import { uid } from './lib/date'

/* Photos live outside the main data: files next to it on the Mac, IndexedDB in a browser. */
const db = () => new Promise<IDBDatabase>((ok, no) => { const r = indexedDB.open('rich-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
const tx = async <T,>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) => { const d = await db(); return new Promise<T>((ok, no) => { const r = fn(d.transaction('p', mode).objectStore('p')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) }) }
const b64 = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(b) })
const urls = new Map<string, string>()

const put = async (id: string, b: Blob) => { if (isNative) await ask('photoSave', { id, data: await b64(b) }); else await tx('readwrite', s => s.put(b, id)); urls.delete(id) }
export async function addPhoto(file: File): Promise<string> {
  const src = URL.createObjectURL(file), img = new Image()
  try {
    await new Promise<void>((ok, no) => { img.onload = () => ok(); img.onerror = () => no(new Error('Bu dosya bir fotoğraf değil ya da açılamadı.')); img.src = src })
    const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas')
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    const blob = await new Promise<Blob | null>(ok => c.toBlob(ok, 'image/jpeg', .88))
    if (!blob) throw new Error('Fotoğraf hazırlanamadı.')
    const id = uid(); await put(id, blob); return id
  } finally { URL.revokeObjectURL(src) }
}
export const photoURL = async (id: string) => {
  if (isNative) return `/photo/${id}.jpg`
  if (!urls.has(id)) { const b = await tx<Blob | undefined>('readonly', s => s.get(id)); if (b) urls.set(id, URL.createObjectURL(b)) }
  return urls.get(id) ?? ''
}
export const usePhoto = (id?: string) => { const [u, s] = useState(''), [n, bump] = useState(0); useEffect(() => { let live = true; if (id) photoURL(id).then(x => live && s(x && isNative ? `${x}?${n}` : x), () => {}); else s(''); return () => { live = false } }, [id, n]); useEffect(() => { const f = () => bump(k => k + 1); addEventListener('rich-photos', f); return () => removeEventListener('rich-photos', f) }, []); return u }
export const packPhotos = async (ids: string[]) => { const out: Record<string, string> = {}; for (const id of ids) try { const u = await photoURL(id); if (u) out[id] = await b64(await (await fetch(u)).blob()) } catch { /* a missing photo must not block a backup */ } return out }
export const unpackPhotos = async (p: Record<string, string>) => { for (const [id, d] of Object.entries(p)) if (/^[a-z0-9]+$/.test(id)) await put(id, await (await fetch('data:image/jpeg;base64,' + d)).blob()) }
