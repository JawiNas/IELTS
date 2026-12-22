export type Item = { q: string; a: string[]; why: string; ref: string; opts?: string[]; h?: string }
export type Group = { type: 'gap' | 'mcq' | 'match' | 'tfng' | 'ynng'; title: string; instruction: string; bank?: string[]; numerals?: boolean; items: Item[] }

export const LETTERS = 'ABCDEFGHIJ'
export const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x']

/** Capitals, spacing, currency signs and curly quotes never cost a mark. Spelling and plurals do. */
export const tidy = (s: string) =>
  s.toLowerCase().replace(/[‘’`]/g, "'").replace(/^[\s£$€]+|[\s.,;]+$/g, '').replace(/^(a|an|the)\s+/, '').replace(/\s+/g, ' ').trim()

export const isRight = (item: Pick<Item, 'a'>, given = '') => {
  const g = tidy(given)
  if (!g) return false
  const tight = g.replace(/[\s-]/g, '')
  return item.a.some(a => {
    const t = tidy(a)
    // Codes and phone numbers may be spaced in any way, but words may not be run together.
    return t === g || (/\d/.test(t) && t.replace(/[\s-]/g, '') === tight)
  })
}

export const BANDS = {
  listen: [[16, 5], [23, 6], [30, 7], [35, 8]],
  academic: [[15, 5], [23, 6], [30, 7], [35, 8]],
  general: [[23, 5], [30, 6], [35, 7], [37, 8]],
} as const

/** Only the published average marks are used, so the result is a range and not a promise. */
export function bandRange(kind: keyof typeof BANDS, score: number) {
  const t = BANDS[kind]
  if (score < t[0][0]) return 'below band 5'
  const last = t[t.length - 1]
  if (score >= last[0]) return 'band 8 or above'
  const i = t.findIndex(([m], n) => score >= m && score < t[n + 1][0])
  return score === t[i][0] ? `about band ${t[i][1]}` : `between band ${t[i][1]} and ${t[i + 1][1]}`
}

/** An average ending in .25 or .75 goes up to the next half or whole band. */
export const overall = (b: number[]) => Math.floor((b.reduce((x, y) => x + y, 0) / b.length) * 2 + 0.5) / 2
