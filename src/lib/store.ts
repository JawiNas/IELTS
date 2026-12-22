import { useSyncExternalStore } from 'react'
import type { Skill } from '../content/tips.ts'

export type Result = { id: string; skill: Skill; title: string; score?: number; total?: number; at: number }
type State = { type: 'academic' | 'general'; results: Result[]; drafts: Record<string, string>; plan: string[]; bands: number[] }

const KEY = 'ielts-practice-v1'
const empty: State = { type: 'academic', results: [], drafts: {}, plan: [], bands: [6.5, 6.5, 5, 7] }
let state = empty
try { state = { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { /* private mode or damaged data: start fresh */ }
const subs = new Set<() => void>()

export const save = (p: Partial<State>) => {
  state = { ...state, ...p }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* storage is full or blocked: keep it for this visit */ }
  subs.forEach(f => f())
}
export const read = () => state
export const reset = () => save(empty)
export const addResult = (r: Omit<Result, 'at'>) => save({ results: [{ ...r, at: Date.now() }, ...state.results].slice(0, 200) })
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), read)
export const best = (results: Result[], id: string) => results.filter(r => r.id === id && r.total).sort((a, b) => b.score! / b.total! - a.score! / a.total!)[0]
