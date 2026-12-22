import { useMemo, useRef, useState } from 'react'
import data from '../content/writing.json'
import { check, words, type Note } from '../lib/check.ts'
import { addResult, read, save } from '../lib/store.ts'
import { clock, useCountdown } from '../lib/hooks.ts'
import { Chart, type ChartData } from './Chart.tsx'

export type Task = { id: string; task: number; kind: string; type: string; title: string; prompt: string; ask?: string; bullets?: string[]; tone?: string; chart?: ChartData; model: string[] | null; why: string; plan: string[] }
export const tasks = data as unknown as Task[]

const LIST = {
  academic: ['My introduction is in my own words', 'I have a clear overview with no figures', 'I have compared, not just listed', 'Every figure and unit is correct', 'I have given no opinions or reasons'],
  general: ['The tone is right for the reader and does not change', 'The purpose is clear in the first lines', 'Each bullet point has its own paragraph and some detail', 'The opening and closing match'],
  both: ['I have answered every part of the question', 'My position is clear in the introduction and does not change', 'Each body paragraph has one main idea, an explanation and an example', 'I have not used a linking word in every sentence', 'I have checked articles, plurals, verb endings and spelling'],
}

export function WriteSession({ t }: { t: Task }) {
  const [text, setText] = useState(read().drafts[t.id] ?? ''), [notes, setNotes] = useState<Note[]>(), [running, setRunning] = useState(false), [show, setShow] = useState<'' | 'plan' | 'model'>(''), [ticks, setTicks] = useState<string[]>([])
  const out = useRef<HTMLDivElement>(null)
  const min = t.task === 1 ? 150 : 250, n = useMemo(() => words(text).length, [text])
  const { left, set } = useCountdown((t.task === 1 ? 20 : 40) * 60, running)
  const edit = (v: string) => { if (!running && !text && v) setRunning(true); setText(v); save({ drafts: { ...read().drafts, [t.id]: v } }) }
  const run = () => { setNotes(check(text, t)); setRunning(false); addResult({ id: t.id, skill: 'write', title: `${t.title}, ${n} words` }); setTimeout(() => out.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50) }
  return (
    <div className="session write">
      <header className="bar"><a className="back" href="#/write">Leave</a><strong className="grow">Task {t.task}: {t.kind}</strong>
        <button className={`clock ${left < 180 ? 'low' : ''}`} onClick={() => setRunning(!running)} aria-label={running ? 'Pause the clock' : 'Start the clock'}>{clock(left)}<small>{left === 0 ? 'Time is up' : running ? 'left' : 'Start'}</small></button></header>
      <div className="split wsplit">
        <article className="passage"><h2>{t.title}</h2><p className="prompt">{t.prompt}</p>
          {t.bullets && <><p>In your letter</p><ul>{t.bullets.map(b => <li key={b}>{b}</li>)}</ul></>}
          {t.ask && <p className="prompt">{t.ask}</p>}<p className="ins">Write at least {min} words. Spend about {t.task === 1 ? 20 : 40} minutes.</p>
          {t.chart && <Chart d={t.chart} />}
          <div className="reveal">
            <button className="btn" aria-expanded={show === 'plan'} onClick={() => setShow(show === 'plan' ? '' : 'plan')}>{show === 'plan' ? 'Hide the plan' : 'Show a plan'}</button>
            {t.model && <button className="btn" aria-expanded={show === 'model'} onClick={() => setShow(show === 'model' ? '' : 'model')}>{show === 'model' ? 'Hide the model answer' : 'Show the model answer'}</button>}
          </div>
          {show === 'plan' && <div className="sheet"><ol>{t.plan.map(p => <li key={p}>{p}</li>)}</ol>{!t.model && <p>{t.why}</p>}</div>}
          {show === 'model' && <div className="sheet">{t.model!.map((p, i) => <p key={i}>{p}</p>)}<p className="note"><b>Why it works.</b> {t.why}</p></div>}
        </article>
        <div className="qs editor">
          <label className="sr" htmlFor="essay">Your answer</label>
          <textarea id="essay" value={text} onChange={e => edit(e.target.value)} placeholder="Start typing. The clock starts with your first word, and your draft is saved on this device." spellCheck={false} />
          <div className="count"><span className="meter"><i style={{ width: `${Math.min(100, (n / min) * 100)}%` }} className={n >= min ? 'full' : ''} /></span><b>{n}</b> of {min} words
            <span className="grow" />{text && <button className="link" onClick={() => { if (notes || n < 20) { edit(''); setNotes(undefined); setRunning(false); set((t.task === 1 ? 20 : 40) * 60) } else run() }}>{notes || n < 20 ? 'Clear' : ''}</button>}
            <button className="btn ink" disabled={n < 20} onClick={run}>Check my writing</button></div>
          <div ref={out} className="checks" aria-live="polite">{notes && <>
            <h3>What the check found</h3>
            <ul>{notes.map((x, i) => <li key={i} className={x.level}><b>{x.level === 'good' ? 'Good' : x.level === 'fix' ? 'Fix' : 'Look at'}</b><span>{x.text}{x.words?.map(w => <mark key={w}>{w}</mark>)}</span></li>)}</ul>
            <p className="ins">This check looks for patterns. It cannot judge your ideas or give you a band, so ask a teacher to compare your work with the public band descriptors.</p>
            <h3>Now check these yourself</h3>
            <div className="ticks">{LIST[t.type as keyof typeof LIST].map(l => <label key={l}><input type="checkbox" checked={ticks.includes(l)} onChange={() => setTicks(ticks.includes(l) ? ticks.filter(x => x !== l) : [...ticks, l])} />{l}</label>)}</div></>}
          </div>
        </div>
      </div>
    </div>)
}
