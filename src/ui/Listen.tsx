import { useEffect, useMemo, useRef, useState } from 'react'
import data from '../content/listening.json'
import { isRight, type Group } from '../lib/marking.ts'
import { addResult } from '../lib/store.ts'
import { clock, useAudioSrc, useCountdown } from '../lib/hooks.ts'
import { Palette, Questions, count, score } from './Questions.tsx'
import { Result } from './Read.tsx'

type Line = { v?: string; t?: string; p?: number }
export type Part = { id: string; part: number; title: string; context: string; tags: string[]; lines: Line[]; groups: Group[] }
export const parts = data as unknown as Part[]
const times = import.meta.glob('../../public/audio/l?.json', { eager: true, import: 'default' }) as Record<string, (number | null)[]>
const timesOf = (id: string) => times[`../../public/audio/${id}.json`]
const WHO: Record<string, string> = { n: 'Narrator', f1: 'Helen', m1: 'Daniel', m2: 'Oliver', f2: 'Tutor', f3: 'Priya' }
const who = (p: Part, v: string) => (p.id === 'l3' && v === 'm1' ? 'Tom' : p.id === 'l4' && v === 'f1' ? 'Lecturer' : WHO[v])

export function ListenSession({ list, id, title }: { list: Part[]; id: string; title: string }) {
  const full = list.length > 1
  const [mode, setMode] = useState<null | 'test' | 'practice'>(null)
  const [ans, setAns] = useState<Record<number, string>>({}), [cur, setCur] = useState(0), [done, setDone] = useState(false), [checking, setChecking] = useState(false), [sure, setSure] = useState(false)
  const [phase, setPhase] = useState<'preview' | 'audio'>('preview'), [pos, setPos] = useState(0), [dur, setDur] = useState(0), [playing, setPlaying] = useState(false), [rate, setRate] = useState(1), [err, setErr] = useState(false)
  const au = useRef<HTMLAudioElement>(null)
  const starts = useMemo(() => { let n = 1; return list.map(t => { const s = n; n += count(t.groups); return s }) }, [list])
  const all = useMemo(() => list.flatMap(t => t.groups.flatMap(g => g.items)), [list])
  const got = list.reduce((n, t, i) => n + score(t.groups, starts[i], ans), 0), answered = Object.values(ans).filter(Boolean).length
  const p = list[cur], tm = timesOf(p.id), src = useAudioSrc(p.id)
  const finish = () => { if (done) return; au.current?.pause(); setDone(true); setChecking(false); setSure(false); setCur(0); setPhase('audio'); scrollTo(0, 0); addResult({ id, skill: 'listen', title, score: got, total: all.length }) }
  const play = () => { au.current?.play().then(() => setErr(false)).catch(() => setErr(true)) }
  const begin = () => { setPhase('audio'); play() }
  const pre = useCountdown(30, mode === 'test' && phase === 'preview' && !checking && !done, begin)
  const chk = useCountdown(120, checking, finish)
  const ended = () => {
    setPlaying(false)
    if (done || mode !== 'test') return
    if (cur < list.length - 1) { setCur(cur + 1); setPhase('preview'); setPos(0); pre.set(30); scrollTo(0, 0) } else { chk.set(120); setChecking(true) }
  }
  useEffect(() => { if (au.current) au.current.playbackRate = rate }, [rate, cur, phase])
  useEffect(() => { const f = (e: Event) => { const n = (e as CustomEvent).detail; let i = starts.length - 1; while (starts[i] > n) i--; if (i !== cur && (done || checking || mode === 'practice')) setCur(i); setTimeout(() => { document.getElementById(`q${n}`)?.scrollIntoView({ block: 'center' }); document.getElementById(`a${n}`)?.focus({ preventScroll: true }) }, 40) }; addEventListener('goto-q', f); return () => removeEventListener('goto-q', f) })
  const seek = (s: number) => { if (au.current) { au.current.currentTime = Math.max(0, s); play() } }
  const free = mode === 'practice' || done

  if (!mode) return (
    <div className="page start">
      <a className="back" href="#/listen">Back</a><h1>{title}</h1><p className="lead">{full ? 'Four parts, 40 questions, about 20 minutes of recordings and pauses. At the end you get two minutes to check.' : p.context}</p>
      <p>Use headphones if you can. The voices are computer-generated, in British and American accents.</p>
      <div className="two">
        <button className="choice listen" onClick={() => setMode('test')}><b>Test mode</b><span>30 seconds to read, then the recording plays once. No pausing, as in the real test.</span></button>
        <button className="choice" onClick={() => { setMode('practice'); setPhase('audio') }}><b>Practice mode</b><span>Pause, go back five seconds, or slow it down.</span></button>
      </div>
    </div>)

  let active = -1
  if (done) for (let i = 0; i < tm.length; i++) if (tm[i] !== null && tm[i]! <= pos + 0.05) active = i
  return (
    <div className="session listen">
      <audio ref={au} src={src} preload="auto" onTimeUpdate={e => setPos(e.currentTarget.currentTime)} onLoadedMetadata={e => setDur(e.currentTarget.duration)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={ended} onError={() => setErr(true)} />
      <header className="bar">
        <a className="back" href="#/listen">Leave</a><strong className="grow">{title}</strong>
        {done ? <b className="clock">{got} / {all.length}</b> : (free || checking) && <button className="btn ink" onClick={() => answered < all.length && !sure ? setSure(true) : finish()}>{sure ? `${all.length - answered} blank. Finish anyway?` : 'Finish'}</button>}
      </header>
      {full && <div className="seg">{list.map((x, i) => <button key={x.id} disabled={!free && !checking && i !== cur} aria-pressed={i === cur} onClick={() => { au.current?.pause(); setCur(i); setPos(0) }}>Part {x.part}</button>)}</div>}
      <div className="player">
        {checking ? <p><b>{clock(chk.left)}</b> to check spelling, plurals and blanks.</p>
          : phase === 'preview' ? <><p><b>{clock(pre.left)}</b> to read the questions. {p.context}</p><button className="btn ink" onClick={begin}>Start now</button></>
          : <>
            {free ? <button className="play" onClick={() => (playing ? au.current?.pause() : play())} aria-label={playing ? 'Pause' : 'Play'}><svg viewBox="0 0 24 24">{playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 3.5v17l14-8.5z" />}</svg></button>
              : err || (!playing && pos === 0) ? <button className="btn ink" onClick={play}>Play</button> : <span className="live" aria-hidden="true"><i /><i /><i /><i /></span>}
            {free && <button className="btn small" onClick={() => seek(pos - 5)}>Back 5 s</button>}
            {free ? <input className="track" type="range" min={0} max={dur || 1} step={0.1} value={pos} aria-label="Position" onChange={e => seek(+e.target.value)} /> : <progress max={dur || 1} value={pos} />}
            <span className="tn">{clock(pos)} / {clock(dur)}</span>
            {free && <select aria-label="Speed" value={rate} onChange={e => setRate(+e.target.value)}><option value={0.8}>0.8×</option><option value={1}>1×</option><option value={1.2}>1.2×</option></select>}
          </>}
      </div>
      {err && <p className="alert">The recording did not start. Check the volume, then press Play again.</p>}
      <div className={`listen-body ${done ? 'two-col' : ''}`}>
        <div className="qs">
          {done && cur === 0 && <Result got={got} total={all.length} kind="listen" />}
          <Questions groups={p.groups} from={starts[cur]} answers={ans} set={(n, v) => setAns(a => ({ ...a, [n]: v }))} done={done} showLabel="Hear it again" onShow={r => { const i = p.lines.findIndex(l => l.t?.includes(r)); seek(tm[i] ?? 0) }} />
        </div>
        {done && <aside className="script"><h3>Script</h3><p className="ins">Tap a line to hear it.</p>{p.lines.map((l, i) => l.t && <button key={i} className={i === active ? 'on' : ''} onClick={() => seek(tm[i] ?? 0)}><b>{who(p, l.v!)}</b>{l.t}</button>)}</aside>}
      </div>
      <Palette total={all.length} answers={ans} done={done} wrong={n => !isRight(all[n - 1], ans[n])} />
    </div>)
}
