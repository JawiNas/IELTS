import { LETTERS, ROMAN, isRight, type Group, type Item } from '../lib/marking.ts'

type P = { groups: Group[]; from: number; answers: Record<number, string>; set: (n: number, v: string) => void; done: boolean; onShow?: (ref: string) => void; showLabel?: string }

const mark = (g: Group, i: number) => (g.numerals ? ROMAN[i] : LETTERS[i])
const full = (g: Group, i: Item) => {
  if (g.type === 'gap') return i.a[0]
  if (g.type === 'mcq' || g.type === 'match') { const n = LETTERS.indexOf(i.a[0]); const list = g.bank ?? i.opts!; return `${mark(g, n)}. ${list[n]}` }
  return i.a[0]
}

export function Questions({ groups, from, answers, set, done, onShow, showLabel }: P) {
  let n = from - 1
  return <>{groups.map((g, gi) => {
    const first = n + 1, last = n + g.items.length
    return (
      <section className="group" key={gi}>
        <h3>Questions {first} to {last}</h3>
        <p className="ins">{g.instruction}</p>
        {g.type === 'match' && <ul className="bank">{g.bank!.map((b, i) => <li key={i}><b>{mark(g, i)}</b>{b}</li>)}</ul>}
        {g.items.map(it => {
          const k = ++n, val = answers[k] ?? '', ok = isRight(it, val), id = `q${k}`
          const [pre, post] = it.q.split('___')
          const choices = g.type === 'tfng' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : g.type === 'ynng' ? ['YES', 'NO', 'NOT GIVEN'] : null
          return (
            <div key={k} id={id} className={`q ${done ? (ok ? 'ok' : 'no') : ''}`}>
              {it.h && <h4>{it.h}</h4>}
              <div className="qrow">
                <span className="num">{k}</span>
                <div className="qbody">
                  {g.type === 'gap' ? (
                    <label>{pre}<input id={`a${k}`} value={val} disabled={done} onChange={e => set(k, e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} aria-label={`Answer ${k}`} />{post}</label>
                  ) : g.type === 'match' ? (
                    <label className="pick">{it.q}<select id={`a${k}`} value={val} disabled={done} onChange={e => set(k, e.target.value)}><option value="">Choose</option>{g.bank!.map((b, i) => <option key={i} value={LETTERS[i]}>{mark(g, i)}. {b}</option>)}</select></label>
                  ) : (
                    <fieldset disabled={done}><legend>{it.q}</legend>
                      <div className={choices ? 'row' : 'col'}>
                        {(choices ?? it.opts!).map((o, i) => { const v = choices ? o : LETTERS[i]; return (
                          <label key={v} className={`opt ${val === v ? 'sel' : ''} ${done && it.a[0] === v ? 'right' : ''}`}><input type="radio" name={id} checked={val === v} onChange={() => set(k, v)} />{!choices && <b>{v}</b>}<span>{choices ? o[0] + o.slice(1).toLowerCase() : o}</span></label>) })}
                      </div>
                    </fieldset>
                  )}
                  {done && <div className="why">
                    <p><strong>{ok ? 'Correct' : val ? 'Not this time' : 'Left blank'}.</strong> {!ok && <>Answer: <mark>{full(g, it)}</mark>. </>}{it.why}</p>
                    {onShow && <button className="link" onClick={() => onShow(it.ref)}>{showLabel}</button>}
                  </div>}
                </div>
              </div>
            </div>)
        })}
      </section>)
  })}</>
}
export const count = (g: Group[]) => g.reduce((n, x) => n + x.items.length, 0)
export const score = (g: Group[], from: number, a: Record<number, string>) => { let n = from - 1; return g.flatMap(x => x.items).filter(i => isRight(i, a[++n])).length }

export function Palette({ total, answers, wrong, done }: { total: number; answers: Record<number, string>; wrong?: (n: number) => boolean; done: boolean }) {
  return <nav className="palette" aria-label="Questions">{Array.from({ length: total }, (_, i) => i + 1).map(n =>
    <button key={n} className={done ? (wrong!(n) ? 'no' : 'ok') : answers[n] ? 'has' : ''} onClick={() => dispatchEvent(new CustomEvent('goto-q', { detail: n }))}>{n}</button>)}</nav>
}
