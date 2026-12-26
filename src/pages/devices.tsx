import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Smartphone, RefreshCw, Unplug, QrCode, Link2 } from 'lucide-react'
import { ask, platform } from '../bridge'
import { useSync, syncNow, joinMac, leave } from '../sync'
import { toast } from '../store'
import { Card, Btn, Sheet, Input, spring } from '../ui'
import { useTick } from '../App'

const ago = (t: number) => { const s = (Date.now() - t) / 1000; return s < 50 ? 'az önce' : s < 3600 ? `${Math.round(s / 60)} dakika önce` : new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) }
export function DevicesCard({ i }: { i?: number }) {
  const { paired, busy, err, at, from } = useSync(), [qr, setQr] = useState<{ png: string; link: string } | null>(null), [code, setCode] = useState('')
  useTick(5000)
  useEffect(() => { const ok = () => toast('Mac ile eşleşti'), no = () => toast('Bu kod Rich’e ait değil.'); addEventListener('rich-paired', ok); addEventListener('rich-pairbad', no); return () => { removeEventListener('rich-paired', ok); removeEventListener('rich-pairbad', no) } }, [])
  const show = async () => { try { setQr(await ask('pairShow')); useSync.setState({ paired: true }) } catch (e) { toast((e as Error).message) } }
  const join = async (e: React.FormEvent) => { e.preventDefault(); if (await ask<boolean>('syncPair', { link: code.trim() })) { setCode(''); await joinMac(); if (!useSync.getState().err) toast('Mac ile eşleşti') } else toast('Bu kod Rich’e ait değil.') }
  if (platform === 'web') return null
  const mac = platform === 'mac'
  return <Card className="s5" title={mac ? 'iPhone' : 'Mac ile eşitleme'} icon={Smartphone} right={at ? Date.now() - at < 45000 && !err ? <span className="livep"><i />canlı</span> : ago(at) : undefined} i={i}>
    <p className="sub">{mac ? paired ? at ? `${from} eşli. Birinde yaptığın birkaç saniye içinde diğerinde görünür. İkisi aynı Wi-Fi’da olmalı. Bu pencereyi kapatsan da Rich arkada eşitlemeye devam eder.` : 'Kod hazır. iPhone’un kamerasıyla okut.' : 'Telefonundaki Rich ile kayıtlarını birleştir. Veriler internete çıkmaz, iki cihaz arasında şifreli gider.'
      : paired ? err || (busy && !at ? 'Mac’teki kayıtlar alınıyor.' : 'Birinde yaptığın birkaç saniye içinde diğerinde görünür. Mac’te Rich açık ve aynı Wi-Fi’da olmalı. Dışarıda yaptıkların eve gelince geçer.') : 'Mac’te Ben > iPhone > Kodu göster de, sonra iPhone kamerasıyla okut.'}</p>
    {!mac && !paired && <form className="own" onSubmit={join}><Input value={code} onChange={e => setCode(e.target.value)} placeholder="ya da bağlantıyı yapıştır" aria-label="Eşleşme bağlantısı" /><Btn type="submit" icon={Link2} disabled={!code}>Eşle</Btn></form>}
    <div className="acts push">{mac ? <Btn kind={paired ? 'ghost' : 'solid'} icon={QrCode} onClick={show}>Kodu göster</Btn> : paired && <Btn icon={RefreshCw} disabled={busy} onClick={syncNow}>{busy ? 'Eşitleniyor' : 'Şimdi eşitle'}</Btn>}{paired && <Btn icon={Unplug} onClick={() => leave()}>Eşleşmeyi kaldır</Btn>}</div>
    <Sheet open={!!qr} onClose={() => setQr(null)} title="iPhone kamerasıyla okut">{qr && <div className="qr"><motion.img src={qr.png} alt="Eşleşme kodu" initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring} /><p className="sub">Önce Rich’i telefona yükle. Kamera uygulamasını aç, koda tut, çıkan “Rich” bağlantısına dokun. Bu kod anahtarındır, kimseyle paylaşma.</p></div>}</Sheet>
  </Card>
}
