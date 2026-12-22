import { useEffect, useRef, useState } from 'react'
import { EMBLEM, TAG, WORD } from './logo-paths.ts'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const Gold = ({ id }: { id: string }) => <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6dca6" /><stop offset=".45" stopColor="#d9ae62" /><stop offset=".7" stopColor="#b98740" /><stop offset="1" stopColor="#ecc985" /></linearGradient></defs>

/** The flat logo. It shows while the 3D one loads, and stays if the device cannot draw 3D. */
const Flat = () => <svg className="flat" viewBox="-560 -350 1120 720" aria-hidden="true"><Gold id="gf" /><path fill="url(#gf)" fillRule="evenodd" d={EMBLEM + WORD + TAG} /></svg>

export function Logo({ intro = false, onReady }: { intro?: boolean; onReady?: (ok: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), [on, setOn] = useState(false)
  useEffect(() => {
    let stop = () => {}, gone = false, begun = false
    const start = () => { if (!begun) { begun = true; load() } }, load = () => import('./logo3d.ts').then(m => { if (gone || !ref.current) return; stop = m.startLogo(ref.current, { intro, still: calm() }).stop; setOn(true); onReady?.(true) }).catch(() => { if (!gone) onReady?.(false) })
    // The footer logo waits until it is scrolled into view, and never runs at the same time as the opening.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !document.documentElement.classList.contains('intro')) start() }), look = () => { io.disconnect(); io.observe(ref.current!) }
    if (intro) start(); else { look(); addEventListener('opening-done', look) }
    return () => { gone = true; io.disconnect(); removeEventListener('opening-done', look); stop() }
  }, [])
  return <div className={`logo3d ${on ? 'on' : ''}`} role="img" aria-label="JANSMA. One vision. Infinite horizons.">{!intro && <Flat />}<canvas ref={ref} /></div>
}

/** Small mark for the header: a stack of flat layers that turns as one solid piece each time the page changes. */
export function Mark({ turn }: { turn: string }) {
  return <span className="mark" key={turn} aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <svg key={i} viewBox="-545 -335 1090 410" style={{ transform: `translateZ(${i - 2}px)` }}>{i === 4 && <Gold id="gm" />}<path d={EMBLEM} fillRule="evenodd" fill={i === 4 ? 'url(#gm)' : '#a87a38'} stroke={i === 4 ? 'url(#gm)' : '#a87a38'} strokeWidth="13" /></svg>)}</span>
}
export const Word = () => <svg className="word" viewBox="-507 113 1014 132" role="img" aria-label="JANSMA"><path d={WORD} fillRule="evenodd" fill="currentColor" stroke="currentColor" strokeWidth="5" /></svg>

/** Opening animation, once per visit. A tap or any key skips it. */
export function Opening() {
  const [state, setState] = useState<'play' | 'leave' | 'gone'>(() => (document.documentElement.classList.contains('intro') ? 'play' : 'gone')), timer = useRef(0)
  const leave = () => setState(s => (s === 'play' ? 'leave' : s)), after = (ms: number) => { clearTimeout(timer.current); timer.current = window.setTimeout(leave, ms) }
  useEffect(() => {
    if (state === 'gone') return
    if (state === 'leave') { document.documentElement.classList.remove('intro'); dispatchEvent(new Event('opening-done')); const t = setTimeout(() => setState('gone'), 500); return () => clearTimeout(t) }
    after(2500); addEventListener('keydown', leave)
    return () => { clearTimeout(timer.current); removeEventListener('keydown', leave) }
  }, [state])
  if (state === 'gone') return null
  return <div className={`opening ${state === 'leave' ? 'leave' : ''}`} onClick={leave}><Logo intro onReady={ok => after(ok ? 3300 : 0)} /></div>
}
