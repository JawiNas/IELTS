import { useEffect, useRef, useState } from 'react'
import data from '../content/speaking.json'
import { addResult } from '../lib/store.ts'
import { clock, playClip, stopClip, useCountdown, useRecorder, type Rec } from '../lib/hooks.ts'

export type Card = { id: string; title: string; card: string; points: string[]; end: string; p3: string[]; model?: string; notes?: string[] }
export type Topic = { id: string; topic: string; qs: string[]; tip: string }
export const cards = data.p2 as Card[], topics = data.p1 as Topic[]

function Level({ rec }: { rec: Rec }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (rec.state !== 'on') return
    const d = new Uint8Array(64); let f = 0
    const draw = () => { rec.level.current?.getByteFrequencyData(d); [...(box.current?.children ?? [])].forEach((c, i) => { (c as HTMLElement).style.transform = `scaleY(${0.06 + d[2 + i] / 255})` }); f = requestAnimationFrame(draw) }
    draw(); return () => cancelAnimationFrame(f)
  }, [rec.state])
  return <div className="level" ref={box} aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <i key={i} />)}</div>
}
const Blocked = () => <p className="alert">The microphone is not available, so nothing is being recorded. Allow it in your browser or device settings, or carry on and speak with the timer.</p>

/** One question: hear it, answer it, listen back. */
function Ask({ id, q, target }: { id: string; q: string; target: string }) {
  const rec = useRecorder(), [t, setT] = useState(0), [talking, setTalking] = useState(false)
  useEffect(() => { if (!talking) return; const s = Date.now(), i = setInterval(() => setT((Date.now() - s) / 1000), 250); return () => clearInterval(i) }, [talking])
  useEffect(() => stopClip, [])
  const go = async () => { stopClip(); if (talking) { rec.stop(); setTalking(false) } else { setT(0); await rec.start(); setTalking(true) } }
  return (
    <li className="ask"><p>{q}</p>
      <div className="row"><button className="btn" disabled={talking} onClick={() => playClip(id)}>Hear it</button><button className={`btn ${talking ? 'stop' : 'ink'}`} onClick={go}>{talking ? 'Stop' : rec.url ? 'Answer again' : 'Answer'}</button>{(talking || t > 0) && <span className="tn">{clock(t)} <small>aim for {target}</small></span>}</div>
      {rec.state === 'on' && <Level rec={rec} />}{rec.state === 'blocked' && <Blocked />}{rec.url && <audio controls src={rec.url} />}
    </li>)
}

export function TopicSession({ t }: { t: Topic }) {
  return <div className="page speak"><a className="back" href="#/speak">Back</a><h1>Part 1: {t.topic}</h1><p className="lead">{t.tip}</p><ol className="asks">{t.qs.map((q, i) => <Ask key={i} id={`${t.id}-${i}`} q={q} target="10 to 20 seconds" />)}</ol></div>
}

export function CardSession({ c }: { c: Card }) {
  const [stage, setStage] = useState<'card' | 'prep' | 'talk' | 'done'>('card'), [notes, setNotes] = useState(''), [show, setShow] = useState(false)
  const rec = useRecorder()
  const talk = async () => { setStage('talk'); t.set(120); await rec.start() }
  const end = () => { rec.stop(); setStage('done'); addResult({ id: c.id, skill: 'speak', title: c.title }) }
  const p = useCountdown(60, stage === 'prep', talk), t = useCountdown(120, stage === 'talk', end)
  useEffect(() => stopClip, [])
  const said = 120 - t.left
  return (
    <div className="page speak">
      <a className="back" href="#/speak">Back</a><h1>Part 2: {c.title}</h1>
      <div className="cue-wrap">
        <div className="cue"><h2>{c.card}</h2><p>You should say:</p><ul>{c.points.map(x => <li key={x}>{x}</li>)}</ul><p>{c.end}</p></div>
        <div className="stagebox">
          {stage === 'card' && <><p>One minute to prepare, then speak for one to two minutes. Your voice stays on this device.</p><div className="row"><button className="btn ink" onClick={() => { stopClip(); p.set(60); setStage('prep') }}>Start my minute</button><button className="btn" onClick={() => playClip(`${c.id}-card`)}>Hear the examiner</button></div></>}
          {stage === 'prep' && <><p className="big">{clock(p.left)}</p><p>Key words only. The recording starts when the minute ends.</p><button className="btn ink" onClick={talk}>I'm ready to speak</button></>}
          {stage === 'talk' && <><p className="big">{clock(said)}</p>{rec.state === 'blocked' ? <Blocked /> : <Level rec={rec} />}<p>{said < 60 ? 'Keep going to at least one minute.' : 'Past one minute. Finish your point, or go on to two.'}</p><button className="btn stop" onClick={end}>Stop</button></>}
          {stage === 'done' && <><p className="big">{clock(said)}</p><p>{said < 60 ? 'Under a minute. Add a feeling, a comparison, or what happened afterwards.' : 'A good length for Part 2.'}</p>{rec.url && <><audio controls src={rec.url} /><p>Listen once for pauses, once for grammar and once for word endings.</p></>}
            <div className="row"><button className="btn ink" onClick={() => { rec.clear(); p.set(60); setStage('prep') }}>Try again</button>{rec.url && !__NATIVE__ && <a className="btn" href={rec.url} download={`${c.title.toLowerCase().replaceAll(' ', '-')}.${rec.ext}`}>Save the recording</a>}</div></>}
          {stage !== 'card' && <label className="notes">Your notes<textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="who / where / what / why" /></label>}
        </div>
      </div>
      {c.model && <section><button className="btn" aria-expanded={show} onClick={() => setShow(!show)}>{show ? 'Hide the model answer' : 'Show a model answer'}</button>
        {show && <div className="sheet">{c.model.split('\n\n').map((x, i) => <p key={i}>{x}</p>)}<ul className="note">{c.notes!.map(n => <li key={n}>{n}</li>)}</ul></div>}</section>}
      <section><h2>Part 3 questions on this topic</h2><p>Talk about people in general: answer, reason, example, then the other side.</p><ol className="asks">{c.p3.map((q, i) => <Ask key={i} id={`${c.id}-${i}`} q={q} target="30 to 45 seconds" />)}</ol></section>
    </div>)
}
