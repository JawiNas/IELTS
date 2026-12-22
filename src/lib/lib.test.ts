import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bandRange, isRight, overall, type Group } from './marking.ts'
import { check, words } from './check.ts'

const load = (f: string) => JSON.parse(readFileSync(new URL(`../content/${f}.json`, import.meta.url), 'utf8'))

test('capitals, spacing and currency signs do not cost a mark', () => {
  assert.ok(isRight({ a: ['Hartwell'] }, ' hartwell '))
  assert.ok(isRight({ a: ['MB4 7QJ'] }, 'mb47qj'))
  assert.ok(isRight({ a: ['25'] }, '£25'))
  assert.ok(isRight({ a: ['library'] }, 'the library'))
})
test('spelling, plurals and blanks do', () => {
  assert.ok(!isRight({ a: ['Hartwell'] }, 'Hartwel'))
  assert.ok(!isRight({ a: ['gloves'] }, 'glove'))
  assert.ok(!isRight({ a: ['gloves'] }, ''))
  assert.ok(!isRight({ a: ['food safety'] }, 'foodsafety'))
})
test('bands follow the published marks', () => {
  assert.equal(bandRange('academic', 30), 'about band 7')
  assert.equal(bandRange('general', 30), 'about band 6')
  assert.equal(bandRange('listen', 26), 'between band 6 and 7')
  assert.equal(bandRange('listen', 40), 'band 8 or above')
  assert.equal(bandRange('general', 22), 'below band 5')
})
test('overall band rounds .25 and .75 up', () => {
  assert.equal(overall([6.5, 6.5, 5, 7]), 6.5)
  assert.equal(overall([6.5, 6.5, 6.5, 7.5]), 7)
  assert.equal(overall([6, 6, 6, 6.5]), 6)
})

const essay = load('writing').find((t: any) => t.id === 'crime')
test('writing check finds the mistakes the guide describes', () => {
  const bad = 'Crime has increased with the advancement of technology. According to me people is gonna cope up with it. Moreover, I don’t discuss about informations.'
  const n = check(bad, essay).map(x => x.text + (x.words ?? []).join('|')).join('\n')
  for (const s of ['more words needed', 'Copied from the question', 'gonna', "don't", 'cope with', 'in my opinion', 'uncountable']) assert.match(n, new RegExp(s))
})
test('every model answer passes its own check', () => {
  for (const t of load('writing')) if (t.model) {
    const fixes = check(t.model.join('\n\n'), t).filter(x => x.level === 'fix')
    assert.deepEqual(fixes, [], t.id)
    assert.ok(words(t.model.join(' ')).length >= (t.task === 1 ? 150 : 250), t.id)
  }
})

test('every question has a valid answer and its evidence is in the text', () => {
  const sets: { id: string; groups: Group[]; text: string }[] = [
    ...load('listening').map((p: any) => ({ ...p, text: p.lines.map((l: any) => l.t ?? '').join('\n') })),
    ...load('reading').texts.map((p: any) => ({ ...p, text: p.paras.map((x: any) => x[1]).join('\n') })),
  ]
  for (const s of sets) for (const g of s.groups) for (const i of g.items) {
    const at = `${s.id}: ${i.q}`
    assert.ok(s.text.includes(i.ref), `evidence ${at}`)
    assert.ok(i.why, at)
    if (g.type === 'gap') assert.ok(i.q.split('___').length === 2, at)
    if (g.type === 'match' || g.type === 'mcq') assert.ok(i.a.every(a => 'ABCDEFGHIJ'.indexOf(a) < (g.bank ?? i.opts)!.length && a), at)
    if (g.type === 'tfng') assert.ok(['TRUE', 'FALSE', 'NOT GIVEN'].includes(i.a[0]), at)
    if (g.type === 'ynng') assert.ok(['YES', 'NO', 'NOT GIVEN'].includes(i.a[0]), at)
  }
})
test('each full test has 40 questions', () => {
  const n = (s: any) => s.groups.reduce((t: number, g: any) => t + g.items.length, 0)
  assert.equal(load('listening').reduce((t: number, p: any) => t + n(p), 0), 40)
  const r = load('reading')
  for (const set of Object.values(r.sets) as string[][]) assert.equal(set.reduce((t, id) => t + n(r.texts.find((x: any) => x.id === id)), 0), 40)
})
