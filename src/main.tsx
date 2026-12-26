import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/instrument-sans/wght.css'
import '@fontsource/dm-mono/400.css'
import './styles.css'
import { App } from './App'
import { ask, isNative } from './bridge'
import { paint } from './look'
import { useS } from './store'
import { sendIfDue } from './weekly'

/* the chosen look is on the page before its first frame */
paint(useS.getState().ui.look, useS.getState().ui.glow)
if (location.hash === '#weekly' && isNative) sendIfDue().catch(() => {}).finally(() => ask('quit'))
else createRoot(document.getElementById('root')!).render(<App />)
