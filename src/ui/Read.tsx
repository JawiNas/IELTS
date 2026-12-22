import { useEffect, useMemo, useRef, useState } from 'react'
import data from '../content/reading.json'
import { bandRange, isRight, type Group } from '../lib/marking.ts'
import { addResult, read as state } from '../lib/store.ts'
import { clock, useCountdown } from '../lib/hooks.ts'
import { Palette, Questions, count, score } from './Questions.tsx'

export type Text = { id: string; title: string; sub: string; kind: string; for: string[]; paras: string[][]; groups: Group[] }
export const texts = data.texts as unknown as Text[]
export const readSet = (t: 'academic' | 'general') => data.sets[t].map(id => texts.find(x => x.id === id)!)
type HL = { p: string; s: number; e: number }

function Para({ id, text, marks, proof, remove }: { id: string; text: string; marks: HL[]; proof: string; remove: (h: HL) => void }) {
  const at = proof ? text.indexOf(proof) : -1
  const cuts = [...new Set([0, text.length, ...marks.flatMap(m => [m.s, m.e]), ...(at >= 0 ? [at, at + proof.length] : [])])].sort((a, b) => a - b)
  return <p data-p={id}>{cuts.slice(0, -1).map((c, i) => {
    const end = cuts[i + 1], t = text.slice(c, end), h = marks.find(m => m.s <= c && m.e >= end), ev = at >= 0 && at <= c && at + proof.length >= end
    return ev ? <mark key={c} className="proof">{t}</mark> : h ? <mark key={c} title="Click to remove" onClick={() => remove(h)}>{t}</mark> : t
  })}</p>
}

export function ReadSession({ list, id, title, minutes }: { list: Text[]; id: string; title: string; minutes: number }) {
  const [ans, setAns] = useState<Record<number, string>>({}), [cur, setCur] = useState(0), [done, setDone] = useState(false)
  const [pane, setPane] = useState<'text' | 'qs'>('text'), [hl, setHl] = useState<HL[]>([]), [proof, setProof] = useState(''), [pop, setPop] = useState<{ x: number; y: number; h: HL } | null>(null)
  const [paused, setPaused] = useState(false), [sure, setSure] = useState(false)
  const box = useRef<HTMLDivElement>(null), qbox = useRef<HTMLDivElement>(null)
  const starts = useMemo(() => { let n = 1; return list.map(t => { const s = n; n += count(t.groups); return s }) }, [list])
  const all = useMemo(() => list.flatMap(t => t.groups.flatMap(g => g.items)), [list])
  const got = list.reduce((n, t, i) => n + score(t.groups, starts[i], ans), 0)
  const finish = () => { if (done) return; setDone(true); setSure(false); setPane('qs'); setCur(0); qbox.current?.scrollTo(0, 0); scrollTo(0, 0); addResult({ id, skill: 'read', title, score: got, total: all.length }) }
  const { left } = useCountdown(minutes * 60, !done && !paused, finish)
  const t = list[cur]

  const goto = (n: number) => {
    let i = starts.length - 1; while (starts[i] > n) i--
    setCur(i); setPane('qs')
    setTimeout(() => { document.getElementById(`q${n}`)?.scrollIntoView({ block: 'center' }); document.getElementById(`a${n}`)?.focus({ preventScroll: true }) }, 40)
  }
  useEffect(() => { const f = (e: Event) => goto((e as CustomEvent).detail); addEventListener('goto-q', f); return () => removeEventListener('goto-q', f) })
  useEffect(() => { box.current?.scrollTo(0, 0); setPop(null); setProof('') }, [cur])

  const select = () => {
    const s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount || done) return setPop(null)
    const r = s.getRangeAt(0), p = (r.startContainer.parentElement?.closest('[data-p]')) as HTMLElement | null
    if (!p || !p.contains(r.endContainer)) return setPop(null)
    const pre = document.createRange(); pre.selectNodeContents(p); pre.setEnd(r.startContainer, r.startOffset)
    const a = pre.toString().length, b = r.getBoundingClientRect()
    setPop({ x: Math.min(Math.max(b.left + b.width / 2, 70), innerWidth - 70), y: b.bottom + 10, h: { p: p.dataset.p!, s: a, e: a + r.toString().length } })
  }
  const answered = Object.values(ans).filter(Boolean).length
  return (
    <div className="session read">
      <header className="bar">
        <a className="back" href="#/read">Leave</a>
        <strong className="grow">{title}</strong>
        {done ? <b className="clock">{got} / {all.length}</b> : <><button className={`clock ${left < 300 ? 'low' : ''}`} onClick={() => setPaused(!paused)} aria-label={paused ? 'Start the clock' : 'Pause the clock'}>{clock(left)}<small>{paused ? 'Paused' : 'left'}</small></button>
          <button className="btn ink" onClick={() => answered < all.length && !sure ? setSure(true) : finish()}>{sure ? `${all.length - answered} blank. Finish anyway?` : 'Finish'}</button></>}
      </header>
      {list.length > 1 && <div className="seg">{list.map((x, i) => <button key={x.id} aria-pressed={i === cur} onClick={() => setCur(i)}>{state().type === 'general' ? 'Section' : 'Passage'} {i + 1}</button>)}</div>}
      <div className="seg panes"><button aria-pressed={pane === 'text'} onClick={() => setPane('text')}>Text</button><button aria-pressed={pane === 'qs'} onClick={() => setPane('qs')}>Questions</button></div>
      <div className={`split show-${pane}`}>
        <article ref={box} className="passage" onPointerUp={() => setTimeout(select, 10)} onKeyUp={select}>
          <h2>{t.title}</h2><p className="sub">{t.sub}</p>
          {t.paras.map(([l, x], i) => { const pid = `${t.id}-${i}`; return x === x.toUpperCase() ? <h3 key={i}>{x}</h3> : (
            <div className={l ? 'lp' : ''} key={i}>{l && <b className="lt">{l}</b>}<Para id={pid} text={x} marks={hl.filter(h => h.p === pid)} proof={proof} remove={h => setHl(hl.filter(o => o !== h))} /></div>) })}
        </article>
        <div ref={qbox} className="qs">
          {done && cur === 0 && <Result got={got} total={all.length} kind={state().type} />}
          <Questions groups={t.groups} from={starts[cur]} answers={ans} set={(n, v) => setAns(a => ({ ...a, [n]: v }))} done={done} showLabel="Show me in the text"
            onShow={r => { setProof(r); setPane('text'); setTimeout(() => document.querySelector('.proof')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60) }} />
          {cur < list.length - 1 && <button className="btn" onClick={() => { setCur(cur + 1); qbox.current?.scrollTo(0, 0); scrollTo(0, 0); if (!done) setPane('text') }}>Next text</button>}
        </div>
      </div>
      <Palette total={all.length} answers={ans} done={done} wrong={n => !isRight(all[n - 1], ans[n])} />
      {pop && <button className="hlbtn" style={{ left: pop.x, top: pop.y }} onPointerDown={e => e.preventDefault()} onClick={() => { setHl([...hl, pop.h]); getSelection()?.removeAllRanges(); setPop(null) }}>Highlight</button>}
    </div>)
}

export function Result({ got, total, kind }: { got: number; total: number; kind: 'listen' | 'academic' | 'general' }) {
  return <div className="result" role="status"><b>{got}<small>/{total}</small></b><p>{total === 40 ? <>That is {bandRange(kind, got)}. Marks needed vary a little from test to test.</> : got === total ? 'Full marks.' : got / total >= 0.75 ? 'Strong. Read the notes on the ones you missed.' : 'Read the note under each answer. Knowing why is worth more than the score.'}</p></div>
}
