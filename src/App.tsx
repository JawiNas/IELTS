import { useEffect, useState } from 'react'
import { CHANGES, PAIRS, PLAN, SKILLS, TIPS, type Skill, type Tip } from './content/tips.ts'
import drills from './content/drills.json'
import dl from './content/downloads.json'
import { best, reset, save, useStore } from './lib/store.ts'
import { playClip, stopClip, useRoute } from './lib/hooks.ts'
import { overall, tidy } from './lib/marking.ts'
import { Morph } from './ui/Morph.tsx'
import { Icon } from './ui/Icon.tsx'
import { Logo, Mark, Opening, Word } from './ui/Logo.tsx'
import { ListenSession, parts } from './ui/Listen.tsx'
import { ReadSession, readSet, texts } from './ui/Read.tsx'
import { WriteSession, tasks } from './ui/Write.tsx'
import { CardSession, TopicSession, cards, topics } from './ui/Speak.tsx'

const keys = Object.keys(SKILLS) as Skill[]
const TypeSwitch = () => { const { type } = useStore(); return <div className="seg type" role="group" aria-label="Test version">{(['academic', 'general'] as const).map(t => <button key={t} aria-pressed={type === t} onClick={() => save({ type: t })}>{t === 'academic' ? 'Academic' : 'General Training'}</button>)}</div> }

function Tips({ list }: { list: Tip[] }) {
  const { type } = useStore()
  return <div className="tips">{list.filter(t => !t.only || t.only === type).map(t => <article key={t.t}><h3>{t.t}</h3><p>{t.d}</p>{t.good && <div className="ba"><p className="b"><s>{t.bad}</s></p><p className="g">{t.good}</p></div>}</article>)}</div>
}

function Home() {
  const s = useStore(), week = Date.now() - 6048e5
  const days = new Set(s.results.filter(r => r.at > week).map(r => new Date(r.at).toDateString())).size
  return <>
    <section className="hero"><div className="wrap hero-in">
      <div><h1>IELTS practice for <em>all four papers</em></h1><p>Timed practice, tips and model answers, updated for the computer test. It works offline and there is no account to create.</p><TypeSwitch />
        <p className="after">{s.results.length ? <>You have finished {s.results.length} {s.results.length === 1 ? 'exercise' : 'exercises'}, on {days} {days === 1 ? 'day' : 'days'} this week.</> : <>New here? Start with <a href="#/listen/l1">Listening Part 1</a>. It takes about five minutes.</>}</p></div>
      <Morph go={k => { location.hash = `#/${k}` }} />
    </div></section>
    <section className="wrap"><h2>Pick a paper</h2><div className="papers">{keys.map(k => { const r = s.results.filter(r => r.skill === k), b = r.filter(r => r.total)[0]
      return <a key={k} className={`paper ${k}`} href={`#/${k}`}><Icon n={k} /><h3>{SKILLS[k].name}</h3><p>{SKILLS[k].shape}</p><p>{SKILLS[k].time}</p><span>{b ? `Last score ${b.score}/${b.total}` : r.length ? `${r.length} done` : 'Not started'}</span></a> })}</div></section>
    <section className="band deep"><div className="wrap"><h2>What has changed since 2019</h2><p>IELTS moved to computer in 2026, so some familiar advice no longer works.</p><Changes /></div></section>
    <section className="wrap duo"><div><h2>Quick drills</h2><p>Five minutes on a bus is enough for one of these.</p><div className="papers small"><a className="paper listen" href="#/drills/sounds"><Icon n="listen" /><h3>Names and numbers</h3><p>Hear it once, type it. Eight clips.</p></a><a className="paper read" href="#/drills/words"><Icon n="read" /><h3>Confusing pairs</h3><p>Affect or effect? Sixteen sentences.</p></a></div></div><Bands /></section>
  </>
}

function Changes() {
  const [i, setI] = useState(0), c = CHANGES[i]
  return <div className="changes"><div className="cc" key={i}><p className="old"><b>In 2019</b><s>{c.then}</s></p><p className="new"><b>Now</b>{c.now}</p></div>
    <div className="row">{CHANGES.map((_, n) => <button key={n} className="dot" aria-label={`Change ${n + 1} of ${CHANGES.length}`} aria-pressed={n === i} onClick={() => setI(n)} />)}<button className="btn gold" onClick={() => setI((i + 1) % CHANGES.length)}>Next change</button></div></div>
}

function Bands() {
  const { bands } = useStore(), avg = bands.reduce((a, b) => a + b, 0) / 4
  return <div className="bands"><h2>Overall band</h2><p>Move the sliders to see what you need.</p>
    <output>{overall(bands).toFixed(1)}</output>
    {keys.map((k, i) => <label key={k} className={k}><span>{SKILLS[k].name}</span><input type="range" min={0} max={9} step={0.5} value={bands[i]} onChange={e => save({ bands: bands.map((b, n) => (n === i ? +e.target.value : b)) })} /><b>{bands[i].toFixed(1)}</b></label>)}
    <p className="ins">The average is {+avg.toFixed(3)}. An average ending in .25 or .75 goes up to the next half or whole band.</p></div>
}

const Row = ({ href, t, d, tag, id }: { href: string; t: string; d: string; tag: string; id: string }) => { const { results } = useStore(), b = best(results, id), any = results.some(r => r.id === id); return <a className="item" href={href}><span className="tag">{tag}</span><span className="it"><b>{t}</b><small>{d}</small></span><span className="st">{b ? `Best ${b.score}/${b.total}` : any ? 'Done' : 'Start'}</span></a> }

function Hub({ k }: { k: Skill }) {
  const { type } = useStore(), s = SKILLS[k], [tab, setTab] = useState<'practice' | 'tips'>('practice'), G = type === 'general'
  return <div className={k}>
    <section className="top"><div className="wrap"><Icon n={k} /><h1>{s.name}</h1><p>{s.line}</p><p className="facts"><b>{s.shape}</b><b>{s.time}</b></p></div></section>
    <div className="wrap">
      <div className="hubbar"><div className="seg" role="group" aria-label="Show">{(['practice', 'tips'] as const).map(t => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t === 'practice' ? 'Practice' : 'Tips'}</button>)}</div>{(k === 'read' || k === 'write') && <TypeSwitch />}</div>
      {tab === 'tips' ? <Tips list={TIPS[k]} /> : <div className="items">
        {k === 'listen' && <><Row id="listen-test" href="#/listen/test" tag="Full test" t="Complete Listening test" d="Four parts, 40 questions, with a band estimate" />{parts.map(p => <Row key={p.id} id={p.id} href={`#/listen/${p.id}`} tag={`Part ${p.part}`} t={p.title} d={p.tags.join(', ')} />)}<Row id="sounds" href="#/drills/sounds" tag="Drill" t="Names and numbers" d="Eight short clips to type" /></>}
        {k === 'read' && <><Row id={`read-test-${type}`} href="#/read/test" tag="Full test" t={`Complete ${G ? 'General Training' : 'Academic'} Reading test`} d="40 questions in 60 minutes, with a band estimate" />{readSet(type).map((t, i) => <Row key={t.id} id={t.id} href={`#/read/${t.id}`} tag={`${G ? 'Section' : 'Passage'} ${i + 1}`} t={t.title} d={`${t.kind}. ${t.sub}`} />)}</>}
        {k === 'write' && [1, 2].map(n => <div key={n}><h2>Task {n}{n === 1 ? (G ? ': letters' : ': reports') : ': essays'}</h2>{tasks.filter(t => t.task === n && (n === 2 || t.type === type)).map(t => <Row key={t.id} id={t.id} href={`#/write/${t.id}`} tag={t.kind} t={t.title} d={t.model ? 'Plan and model answer' : 'Plan only: write this one yourself'} />)}</div>)}
        {k === 'speak' && <><h2>Part 1: about you</h2>{topics.map(t => <Row key={t.id} id={t.id} href={`#/speak/${t.id}`} tag="Part 1" t={t.topic} d={`${t.qs.length} questions, read by an examiner`} />)}<h2>Parts 2 and 3: the topic card</h2>{cards.map(c => <Row key={c.id} id={c.id} href={`#/speak/${c.id}`} tag="Card" t={c.title} d={c.model ? 'With a model answer' : 'With Part 3 questions'} />)}</>}
      </div>}
    </div></div>
}

function Sounds() {
  const [i, setI] = useState(0), [v, setV] = useState(''), [res, setRes] = useState<boolean[]>([]), [shown, setShown] = useState(false), d = drills[i] as (typeof drills)[0] & { show?: string; ask?: string }
  useEffect(() => stopClip, [])
  const norm = (s: string) => tidy(s).replace(/[\s,-]/g, '')
  const ok = d && d.a.some(a => norm(a) === norm(v))
  if (!d) return <Score got={res.filter(Boolean).length} of={drills.length} again={() => { setI(0); setRes([]) }} />
  return <div className="page drill listen"><a className="back" href="#/listen">Back</a><p className="tn">{i + 1} of {drills.length}</p><h1>{d.kind}</h1><p className="lead">{d.ask ? d.ask.replace('___', '……') : 'Listen, then type exactly what you need for the form.'}</p>
    <button className="btn ink bigbtn" onClick={() => playClip(d.id)}>Play the clip</button>
    <form onSubmit={e => { e.preventDefault(); if (shown) { setI(i + 1); setV(''); setShown(false) } else if (v.trim()) { setShown(true); setRes([...res, ok]) } }}>
      <label htmlFor="dr">Your answer</label><input id="dr" value={v} readOnly={shown} onChange={e => setV(e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
      {shown && <div className={`why ${ok ? 'ok' : 'no'}`}><p><strong>{ok ? 'Correct.' : 'Not this time.'}</strong> The answer is <mark>{d.show ?? d.a[0]}</mark></p><p>“{d.t}”</p></div>}
      <button className="btn ink">{shown ? 'Next' : 'Check'}</button></form></div>
}

function Pairs() {
  const [i, setI] = useState(0), [pick, setPick] = useState<number | null>(null), [n, setN] = useState(0), p = PAIRS[i]
  if (!p) return <Score got={n} of={PAIRS.length} again={() => { setI(0); setN(0) }} />
  const [a, b] = p.s.split('___')
  return <div className="page drill read"><a className="back" href="#/">Back</a><p className="tn">{i + 1} of {PAIRS.length}</p><h1 className="sent" key={i}>{a}<u>{pick === null ? '\u2007\u2007\u2007\u2007\u2007\u2007' : [p.a, p.b][p.k]}</u>{b}</h1>
    <div className="two">{[p.a, p.b].map((w, k) => <button key={w} disabled={pick !== null} className={`choice ${pick === null ? '' : k === p.k ? 'right' : k === pick ? 'wrong' : ''}`} onClick={() => { setPick(k); if (k === p.k) setN(n + 1) }}><b>{w}</b></button>)}</div>
    {pick !== null && <div className={`why ${pick === p.k ? 'ok' : 'no'}`}><p><strong>{pick === p.k ? 'Correct.' : 'Not this time.'}</strong> {p.why}</p><button className="btn ink" autoFocus onClick={() => { setPick(null); setI(i + 1) }}>Next</button></div>}</div>
}
const Score = ({ got, of, again }: { got: number; of: number; again: () => void }) => <div className="page drill"><h1>{got} out of {of}</h1><p className="lead">{got === of ? 'Full marks. Try it again in a week to see if it stuck.' : 'Go again until you get them all.'}</p><div className="row"><button className="btn ink" onClick={again}>Go again</button><a className="btn" href="#/">Home</a></div></div>

function Plan() {
  const { plan, results } = useStore(), [ask, setAsk] = useState(false), total = PLAN.reduce((n, w) => n + w.d.length, 0)
  return <div className="wrap plan"><h1>Four-week plan</h1><p className="lead">About 90 minutes a day. If you have longer, spend two weeks on each step.</p><div className="meter"><i style={{ width: `${(plan.length / total) * 100}%` }} /></div><p>{plan.length} of {total} done</p>
    <div className="weeks">{PLAN.map((w, i) => <section key={w.w}><h2><small>Week {i + 1}</small>{w.w}</h2><div className="ticks">{w.d.map((d, k) => { const id = `${i}-${k}`, on = plan.includes(id); return <label key={id}><input type="checkbox" checked={on} onChange={() => save({ plan: on ? plan.filter(x => x !== id) : [...plan, id] })} />{d}</label> })}</div></section>)}</div>
    <h2>Your history</h2>{results.length ? <ul className="hist">{results.slice(0, 20).map(r => <li key={r.at} className={r.skill}><b>{r.title}</b><span>{r.total ? `${r.score}/${r.total}` : SKILLS[r.skill].name}</span><time>{new Date(r.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</time></li>)}</ul> : <p>Finished exercises appear here. They are stored only on this device.</p>}
    {(results.length > 0 || plan.length > 0) && <button className="btn" onClick={() => { if (ask) { reset(); setAsk(false) } else setAsk(true) }}>{ask ? 'Delete everything, including drafts?' : 'Clear my progress'}</button>}</div>
}

type InstallEvent = Event & { prompt: () => Promise<void> }
let install: InstallEvent | null = null
addEventListener('beforeinstallprompt', e => { e.preventDefault(); install = e as InstallEvent; dispatchEvent(new Event('can-install')) })
function Download() {
  const [can, setCan] = useState(!!install), ua = navigator.userAgent
  useEffect(() => { const f = () => setCan(true); addEventListener('can-install', f); return () => removeEventListener('can-install', f) }, [])
  const mine = /iPhone|iPad/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(ua) ? 'android' : /Win/.test(ua) ? 'windows' : /Mac/.test(ua) ? 'mac' : ''
  const list = [
    { id: 'windows', n: 'Windows', s: 'Windows 10 and 11', how: ['Open the downloaded file.', 'If Windows shows a blue “protected your PC” box, choose More info, then Run anyway. It appears because the app has no paid certificate.'] },
    { id: 'mac', n: 'Mac', s: 'macOS 13 or later, Intel and Apple silicon', how: ['Open the file and drag the app to Applications.', 'The first time, macOS will block it because it is not from the App Store. Open System Settings, then Privacy & Security, and choose Open Anyway.'] },
    { id: 'android', n: 'Android', s: 'Android 8 or later', how: ['Open the downloaded file on your phone.', 'If Android asks, allow your browser to install apps, then choose Install.'] },
    { id: 'ios', n: 'iPhone and iPad', s: 'Installs from Safari, no App Store needed', how: ['Open this page in Safari.', 'Tap the Share button, then Add to Home Screen.', 'Open it once from the Home Screen while you are online, so that it saves the recordings.'] },
  ].sort((a, b) => +(b.id === mine) - +(a.id === mine))
  return <div className="wrap get"><h1>Get the app</h1><p className="lead">Everything runs on your own device, with no internet needed after you install it.</p>
    {can && <p><button className="btn ink" onClick={() => { install?.prompt(); setCan(false) }}>Install from this browser</button></p>}
    <div className="gets">{list.map(o => { const f = (dl as Record<string, { file: string; size: string } | undefined>)[o.id]; return <section key={o.id} className={o.id === mine ? 'mine' : ''}><h2>{o.n}</h2><p>{o.s}</p>{f ? <a className="btn ink" href={`./downloads/${f.file}`} download>Download for {o.n} ({f.size})</a> : o.id !== 'ios' && <p className="ins">This download is being prepared.</p>}<ol>{o.how.map(h => <li key={h}>{h}</li>)}</ol></section> })}</div></div>
}

export function App() {
  const r = useRoute(), [a, b] = r, { type } = useStore()
  useEffect(() => { scrollTo(0, 0) }, [r.join('/')])
  let page = <Home />, bare = false
  if (a === 'listen' && b) { const l = b === 'test' ? parts : parts.filter(p => p.id === b); if (l.length) { bare = true; page = <ListenSession key={b} list={l} id={b === 'test' ? 'listen-test' : b} title={b === 'test' ? 'Complete Listening test' : l[0].title} /> } }
  else if (a === 'read' && b) { const l = b === 'test' ? readSet(type) : texts.filter(p => p.id === b); if (l.length) { bare = true; page = <ReadSession key={b + type} list={l} id={b === 'test' ? `read-test-${type}` : b} title={b === 'test' ? 'Complete Reading test' : l[0].title} minutes={b === 'test' ? 60 : 20} /> } }
  else if (a === 'write' && b) { const t = tasks.find(t => t.id === b); if (t) { bare = true; page = <WriteSession key={b} t={t} /> } }
  else if (a === 'speak' && b) { const c = cards.find(c => c.id === b), t = topics.find(t => t.id === b); if (c) page = <CardSession key={b} c={c} />; else if (t) page = <TopicSession key={b} t={t} /> }
  else if (keys.includes(a as Skill)) page = <Hub key={a} k={a as Skill} />
  else if (a === 'drills') page = b === 'words' ? <Pairs /> : <Sounds />
  else if (a === 'plan') page = <Plan />
  else if (a === 'get' && !__NATIVE__) page = <Download />
  const Nav = ({ c }: { c: string }) => <nav className={c} aria-label="Main">{keys.map(k => <a key={k} href={`#/${k}`} className={k} aria-current={a === k ? 'page' : undefined}><Icon n={k} />{SKILLS[k].name}</a>)}<a href="#/plan" aria-current={a === 'plan' ? 'page' : undefined}><Icon n="plan" />Plan</a></nav>
  if (bare) return <><Opening />{page}</>
  return <><Opening /><header className="site"><div className="wrap"><a className="logo" href="#/"><Mark turn={r.join('/')} /><span><Word />IELTS Practice</span></a><Nav c="desk" />{!__NATIVE__ && <a className="btn gold small" href="#/get">Get the app</a>}</div></header>
    <main>{page}</main>
    <footer><div className="wrap"><Logo /><div><p>The practice texts, recordings and model answers were written for this app and are not official IELTS material. The voices are computer-generated. IELTS is a trademark of its owners, who have not reviewed or endorsed this app.</p><p>Test facts were checked in December 2026. Confirm anything that affects your booking with your test centre.</p></div></div></footer><Nav c="tabs" /></>
}
