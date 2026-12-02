import { create } from 'zustand'
import {
  type Round,
  type RoundPlayer,
  STORAGE_VERSION,
  type WolfChoice,
  editPlayer,
  keepLatest,
  normalizeStored,
  setWolfChoice,
  tapPutts,
  tapRound,
} from './round'

/** The one key this app uses. A change to the stored shape needs a new version and a migration. */
export const STORAGE_KEY = 'agolfcard-v1'

function read(): Round[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? normalizeStored(JSON.parse(raw)) : []
  } catch {
    return []
  }
}

function write(rounds: Round[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, rounds }))
    return true
  } catch {
    return false
  }
}

interface State {
  /** Newest first. */
  rounds: Round[]
  /** True when the last write to the phone failed. */
  saveFailed: boolean
  addRound: (round: Round) => void
  tap: (roundId: string, player: number, hole: number, delta: 1 | -1) => void
  tapPutts: (roundId: string, player: number, hole: number, delta: 1 | -1) => void
  setWolf: (roundId: string, hole: number, choice: WolfChoice) => void
  editPlayer: (roundId: string, player: number, change: Partial<Pick<RoundPlayer, 'name' | 'index' | 'hcp'>>) => void
  removeRound: (roundId: string) => void
  /** Deletes every round except the most recent one. */
  removeOlder: () => void
  removeAll: () => void
  retrySave: () => void
}

export const useStore = create<State>((set, get) => {
  // Every change is written to the phone straight away.
  const commit = (rounds: Round[]) => set({ rounds, saveFailed: !write(rounds) })
  return {
    rounds: read(),
    saveFailed: false,
    addRound: (round) => commit([round, ...get().rounds]),
    tap: (roundId, player, hole, delta) =>
      commit(get().rounds.map((r) => (r.id === roundId ? tapRound(r, player, hole, delta, Date.now()) : r))),
    tapPutts: (roundId, player, hole, delta) =>
      commit(get().rounds.map((r) => (r.id === roundId ? tapPutts(r, player, hole, delta, Date.now()) : r))),
    setWolf: (roundId, hole, choice) =>
      commit(get().rounds.map((r) => (r.id === roundId ? setWolfChoice(r, hole, choice, Date.now()) : r))),
    editPlayer: (roundId, player, change) =>
      commit(get().rounds.map((r) => (r.id === roundId ? editPlayer(r, player, change, Date.now()) : r))),
    removeRound: (roundId) => commit(get().rounds.filter((r) => r.id !== roundId)),
    removeOlder: () => commit(keepLatest(get().rounds)),
    removeAll: () => commit([]),
    retrySave: () => set({ saveFailed: !write(get().rounds) }),
  }
})
