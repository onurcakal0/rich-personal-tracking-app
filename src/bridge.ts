type Handler = { postMessage: (m: unknown) => Promise<unknown> }
const h = () => (window.webkit?.messageHandlers as Record<string, Handler> | undefined)?.ask
export const isNative = !!h()
declare global { interface Window { __RICH_PLATFORM__?: string } }
export const platform: 'mac' | 'ios' | 'web' = !h() ? 'web' : window.__RICH_PLATFORM__ === 'ios' ? 'ios' : 'mac'
export const isMac = platform === 'mac'
/** Asks the Mac shell to do something the web page cannot. Rejects with a readable Turkish message. */
export const ask = async <T,>(type: string, body: Record<string, unknown> = {}): Promise<T> => {
  const x = h()
  if (!x) throw new Error('Bu özellik Mac uygulamasında çalışır.')
  try { return await x.postMessage({ type, ...body }) as T }
  catch (e) { throw new Error(e instanceof Error ? e.message : String(e)) }
}
