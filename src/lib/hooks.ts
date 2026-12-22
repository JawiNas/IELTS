import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

export const useRoute = () => useSyncExternalStore(f => (addEventListener('hashchange', f), () => removeEventListener('hashchange', f)), () => location.hash.slice(2)).split('/').filter(Boolean)
export const audioUrl = (id: string) => `./audio/${id}.mp3`

/** Inside the installed apps the files come from a custom address that cannot send part of a file,
 *  which some system players insist on. Loading the whole clip first avoids that. */
const blobs = new Map<string, Promise<string>>()
export const localAudio = (id: string) => {
  if (!blobs.has(id)) {
    const p = fetch(audioUrl(id)).then(r => r.blob()).then(b => URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })))
    p.catch(() => blobs.delete(id)); blobs.set(id, p)
  }
  return blobs.get(id)!
}
export function useAudioSrc(id: string) {
  const [src, setSrc] = useState(__NATIVE__ ? undefined : audioUrl(id))
  useEffect(() => { if (!__NATIVE__) { setSrc(audioUrl(id)); return } let on = true; setSrc(undefined); localAudio(id).then(u => on && setSrc(u), () => {}); return () => { on = false } }, [id])
  return src
}
export const clock = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`

/** Counts from the real clock, so a sleeping phone or background tab does not stop it. */
export function useCountdown(seconds: number, running: boolean, onEnd?: () => void) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd); end.current = onEnd
  const kept = useRef(seconds)
  useEffect(() => {
    if (!running) return
    const until = Date.now() + kept.current * 1000
    const t = setInterval(() => {
      const l = Math.max(0, (until - Date.now()) / 1000)
      kept.current = l; setLeft(l)
      if (!l) { clearInterval(t); end.current?.() }
    }, 250)
    return () => clearInterval(t)
  }, [running])
  return { left, set: (s: number) => { kept.current = s; setLeft(s) } }
}

/** Plays one short clip at a time, anywhere in the app. */
let current: HTMLAudioElement | null = null
export const stopClip = () => { current?.pause(); current = null }
export async function playClip(id: string) {
  stopClip()
  const a = new Audio(); current = a
  try {
    a.src = __NATIVE__ ? await localAudio(id) : audioUrl(id)
    if (current === a) await a.play()
  } catch { /* stopped, or another clip was started */ }
}

export type Rec = { state: 'idle' | 'on' | 'blocked'; url?: string; start: () => Promise<boolean>; stop: () => void; clear: () => void; level: React.RefObject<AnalyserNode | null>; ext: string }
/** Records in memory only. Nothing is uploaded or saved unless the person downloads it. */
export function useRecorder(): Rec {
  const [state, setState] = useState<Rec['state']>('idle'), [url, setUrl] = useState<string>()
  const mr = useRef<MediaRecorder | null>(null), level = useRef<AnalyserNode | null>(null), ctx = useRef<AudioContext | null>(null), alive = useRef(true), ext = useRef('webm')
  const drop = () => { mr.current?.stream.getTracks().forEach(t => t.stop()); ctx.current?.close().catch(() => {}); ctx.current = null; level.current = null }
  useEffect(() => { alive.current = true; return () => { alive.current = false; if (mr.current?.state === 'recording') mr.current.stop(); drop() } }, [])
  return {
    state, url, level, ext: ext.current,
    async start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (!alive.current) { stream.getTracks().forEach(t => t.stop()); return false }
        const r = new MediaRecorder(stream), chunks: Blob[] = []
        ext.current = r.mimeType.includes('mp4') ? 'm4a' : 'webm'
        r.ondataavailable = e => chunks.push(e.data)
        r.onstop = () => { drop(); if (alive.current) { setUrl(URL.createObjectURL(new Blob(chunks, { type: r.mimeType }))); setState('idle') } }
        ctx.current = new AudioContext(); const an = ctx.current.createAnalyser(); an.fftSize = 128; ctx.current.createMediaStreamSource(stream).connect(an); level.current = an
        mr.current = r; r.start(); setUrl(undefined); setState('on'); return true
      } catch { setState('blocked'); return false }
    },
    stop() { if (mr.current?.state === 'recording') mr.current.stop() },
    clear() { setUrl(undefined) },
  }
}
