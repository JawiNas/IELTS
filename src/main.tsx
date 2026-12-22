import { createRoot } from 'react-dom/client'
import '@fontsource-variable/outfit'
import '@fontsource-variable/atkinson-hyperlegible-next'
import './style.css'
import { App } from './App.tsx'

createRoot(document.getElementById('root')!).render(<App />)
if (!__NATIVE__) import('virtual:pwa-register').then(r => r.registerSW({ immediate: true }))
