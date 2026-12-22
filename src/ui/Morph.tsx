import { useEffect, useState } from 'react'
import { SKILLS, type Skill } from '../content/tips.ts'

const N = 64
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 3.1) * 4375.5; return x - Math.floor(x) }
type Bar = { x: number; y: number; w: number; h: number; r: number; hot?: boolean }

// The same 64 bars are a sound wave, a page of text, a bar chart and a voice.
const SHAPES: Record<Skill, Bar[]> = {
  listen: Array.from({ length: N }, (_, i) => {
    const env = Math.sin((i / (N - 1)) * Math.PI) ** 0.7 * (0.55 + 0.45 * Math.sin(i * 0.55)), h = 5 + Math.abs(env) * 62 * (0.45 + rnd(i) * 0.55)
    return { x: 3 + i * 1.485, y: 50 - h / 2, w: 0.85, h, r: 0, hot: i > 25 && i < 39 }
  }),
  read: (() => {
    const out: Bar[] = []
    for (let row = 0; row < 8; row++) {
      let x = 8
      for (let c = 0; c < 8; c++) {
        const w = Math.min(4.5 + rnd(row * 8 + c + 40) * 9.5, 92 - x), end = row === 3 || row === 7
        out.push({ x: Math.min(x, 90), y: 14 + row * 9.6, w: end && c > 4 ? 0.01 : Math.max(w, 0.01), h: end && c > 4 ? 0.01 : 4.2, r: 0, hot: row === 4 && c > 1 && c < 6 })
        x += w + 1.8
      }
    }
    return out
  })(),
  write: Array.from({ length: N }, (_, i) => {
    const col = i % 8, lv = Math.floor(i / 8), tall = [2, 3, 3, 4, 5, 5, 7, 8][col]
    return { x: 9 + col * 10.6, y: lv < tall ? 80 - lv * 8.6 : 86, w: 8, h: lv < tall ? 7.4 : 0.6, r: 0, hot: col === 7 }
  }),
  speak: Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2, len = 9 + 15 * Math.abs(Math.sin(i * 0.39)) * (0.5 + rnd(i + 9) * 0.5)
    return { x: 50 + Math.cos(a) * (19 + len / 2) - 0.6, y: 50 + Math.sin(a) * (19 + len / 2) - len / 2, w: 1.2, h: len, r: (a * 180) / Math.PI + 90, hot: i % 8 < 2 }
  }),
}

export function Morph({ go }: { go: (s: Skill) => void }) {
  const [skill, setSkill] = useState<Skill>('listen'), [auto, setAuto] = useState(true)
  const keys = Object.keys(SKILLS) as Skill[]
  useEffect(() => {
    if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setSkill(s => keys[(keys.indexOf(s) + 1) % 4]), 3600)
    return () => clearInterval(t)
  }, [auto])
  return (
    <div className={`morph is-${skill}`}>
      <div className="stage" aria-hidden="true">
        {SHAPES[skill].map((b, i) => (
          <i key={i} className={b.hot ? 'hot' : ''} style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, transform: `rotate(${b.r}deg)`, transitionDelay: `${(i % 16) * 14}ms`, animationDelay: `${-rnd(i) * 1.6}s` }} />
        ))}
      </div>
      <div className="morph-tabs">
        {keys.map(k => (
          <button key={k} className={k} aria-pressed={k === skill} onClick={() => k === skill && !auto ? go(k) : (setAuto(false), setSkill(k))}>{SKILLS[k].name}</button>
        ))}
      </div>
      <div className="morph-foot" key={skill}><p>{SKILLS[skill].line}</p><a className="btn ink" href={`#/${skill}`}>Open {SKILLS[skill].name}</a></div>
    </div>
  )
}
