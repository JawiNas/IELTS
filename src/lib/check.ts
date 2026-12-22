export type Note = { level: 'fix' | 'look' | 'good'; text: string; words?: string[] }
export type CheckTask = { task: number; type: string; tone?: string; prompt: string; ask?: string }

export const words = (s: string) => s.match(/[\p{L}\p{N}][\p{L}\p{N}'’.,%-]*/gu) ?? []
const clean = (w: string) => w.toLowerCase().replace(/’/g, "'").replace(/[.,]+$/, '')

const LINKERS = ['to begin with', 'first of all', 'firstly', 'secondly', 'thirdly', 'moreover', 'furthermore', 'in addition', 'additionally', 'besides', 'thus', 'hence', 'therefore', 'consequently', 'however', 'nevertheless', 'on the other hand', 'in conclusion', 'to conclude', 'for example', 'for instance', 'as a result', 'overall', 'finally']
const INFORMAL = ['gonna', 'wanna', 'gotta', 'kids', 'lots of', 'a lot of', 'stuff', 'guys', 'ok', 'okay', 'cool', 'awesome', 'kind of', 'sort of', 'nowadays people are like', 'etc', 'u', 'ur']
const SLIPS: [RegExp, string][] = [
  [/\bdiscuss(?:es|ed|ing)? about\b/i, 'discuss (no ‘about’)'],
  [/\bdescrib(?:e|es|ed|ing) about\b/i, 'describe (no ‘about’)'],
  [/\b(?:informations|advices|equipments|furnitures|luggages|homeworks|knowledges|researches)\b/i, 'an uncountable noun has no -s'],
  [/\bcope up with\b/i, 'cope with'],
  [/\bmore (?:better|worse|easier|cheaper|faster|safer|bigger|higher)\b/i, 'leave out ‘more’'],
  [/\baccording to me\b/i, 'in my opinion'],
  [/\bone of (?:my|the|his|her|their|our) (?:friend|reason|problem|solution|advantage|disadvantage|cause|way)\b/i, 'one of … needs a plural'],
  [/\bpeople (?:is|was|has)\b/i, 'people are / were / have'],
  [/\bdid(?: not|n['’]t) (?:went|saw|took|made|came|had|did|got)\b/i, 'did not + base verb'],
  [/\bsince (?:\w+) (?:years|months|weeks|days)\b/i, 'for … years'],
  [/\bmarried with\b/i, 'married to'],
  [/\b(?:gave|give|giving) (?:an |the |my )?exams?\b/i, 'take an exam'],
]

const phrase = (p: string) => new RegExp(`(?<![\\p{L}'])${p}(?![\\p{L}'])`, 'giu')

export function check(text: string, t: CheckTask): Note[] {
  const out: Note[] = []
  const w = words(text), n = w.length
  const min = t.task === 1 ? 150 : 250, max = t.task === 1 ? 200 : 320
  const body = text.replace(/’/g, "'")
  const letter = t.task === 1 && t.type === 'general'
  const formal = t.tone !== 'informal'

  if (n < min) out.push({ level: 'fix', text: `${min - n} more ${min - n === 1 ? 'word' : 'words'} needed. The minimum is ${min}.` })
  else if (n > max) out.push({ level: 'look', text: `${n} words is longer than you need. Every extra line takes checking time from the rest.` })
  else out.push({ level: 'good', text: `${n} words is a good length.` })

  const paras = text.split(/\n\s*\n|\n/).filter(p => words(p).length > 12)
  if (n > 80 && paras.length < 3) out.push({ level: 'fix', text: 'Leave a blank line between paragraphs. This reads as one or two blocks.' })

  // Runs of six or more words taken from the question
  const src = words(`${t.prompt} ${t.ask ?? ''}`).map(clean), mine = w.map(clean), copied: string[] = []
  for (let i = 0; i + 6 <= mine.length; i++) {
    let best = 0
    for (let j = 0; j < src.length; j++) { let k = 0; while (j + k < src.length && i + k < mine.length && src[j + k] === mine[i + k]) k++; best = Math.max(best, k) }
    if (best >= 6) { copied.push(w.slice(i, i + best).join(' ')); i += best - 1 }
  }
  if (copied.length) out.push({ level: 'fix', text: 'Copied from the question. Put it in your own words, because copied words are not counted.', words: copied })

  if (formal) {
    const found = [...new Set(INFORMAL.filter(x => phrase(x).test(body)))]
    if (found.length) out.push({ level: 'fix', text: 'Too informal for this task.', words: found })
    const short = [...new Set((body.match(/\b\w+'(?:t|re|ve|ll|d|m)\b|\b(?:it|that|there|he|she|what)'s\b/gi) ?? []).map(x => x.toLowerCase()))]
    if (short.length) out.push({ level: 'fix', text: 'Write short forms in full, for example ‘do not’.', words: short })
  }

  const slips = SLIPS.flatMap(([r, fix]) => { const m = body.match(r); return m ? [`${m[0]} → ${fix}`] : [] })
  if (slips.length) out.push({ level: 'fix', text: 'Common slips to correct.', words: slips })

  const sentences = body.split(/(?<=[.!?])\s+|\n+/).filter(s => words(s).length > 2)
  const starts = sentences.filter(s => LINKERS.some(l => s.trim().toLowerCase().startsWith(l)))
  if (sentences.length > 4 && starts.length / sentences.length > 0.4) out.push({ level: 'fix', text: `${starts.length} of your ${sentences.length} sentences start with a linking word. Remove about half of them.` })

  const long = sentences.filter(s => words(s).length > 40)
  if (long.length) out.push({ level: 'look', text: `${long.length === 1 ? 'One sentence is' : `${long.length} sentences are`} over 40 words. Check for a missing full stop.`, words: long.map(s => words(s).slice(0, 6).join(' ') + ' …') })

  const count = new Map<string, number>()
  for (const x of mine) if (x.length > 5) count.set(x, (count.get(x) ?? 0) + 1)
  const prompt = new Set(src)
  const rep = [...count].filter(([x, c]) => c >= 5 && !prompt.has(x)).map(([x, c]) => `${x} (${c} times)`)
  if (rep.length) out.push({ level: 'look', text: 'Repeated often. Try another word in some places.', words: rep })

  if (t.task === 1 && t.type === 'academic' && n > 40) {
    if (!/\b(overall|in general|it is clear|on the whole|in summary)\b/i.test(body)) out.push({ level: 'fix', text: 'I cannot find an overview. Add a sentence that begins ‘Overall,’ with the main features and no figures.' })
    if (/\b(i think|i believe|in my opinion|in my view)\b/i.test(body)) out.push({ level: 'fix', text: 'Task 1 should not contain your opinion.' })
  }
  if (letter && n > 40) {
    if (!/^\s*(dear|hi|hello)\b/i.test(body)) out.push({ level: 'fix', text: 'Start with a greeting, such as ‘Dear Sir or Madam,’ or ‘Hi Tom,’.' })
    const nameless = /dear sir/i.test(body)
    if (nameless && /yours sincerely/i.test(body)) out.push({ level: 'fix', text: '‘Dear Sir or Madam’ ends with ‘Yours faithfully’.' })
    if (!nameless && /yours faithfully/i.test(body)) out.push({ level: 'fix', text: 'You used a name, so end with ‘Yours sincerely’.' })
  }
  if (t.task === 2 && n > 80 && /\b(opinion|agree|outweigh)\b/i.test(t.ask ?? '') && !/\b(i|my)\b/i.test(body)) out.push({ level: 'look', text: 'The question asks what you think. Make your position clear in the introduction.' })
  return out
}
