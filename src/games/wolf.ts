import { type GameConfig, type Round, roundHoles } from '../lib/round'
import { allNets, gameStrokes } from './strokes'
import type { GameDef, GameResult } from './types'

/** The wolf rotates by hole in the order the players were entered. */
export function wolfOn(position: number, players: number): number {
  return position % players
}

/**
 * On each hole the wolf picks a partner or goes alone, and the sides are
 * compared by better-ball net score. A halved hole scores nothing. A hole
 * counts once all four have a score and the wolf's choice is in.
 */
function score(round: Round, options: GameConfig = round.game!): GameResult {
  const strokes = gameStrokes(round, options, 'offLow')
  const points = round.players.map(() => 0)
  const value = options.wolfPoints
  roundHoles(round).forEach((h, position) => {
    const wolf = wolfOn(position, round.players.length)
    const choice = round.wolf[h]
    const nets = allNets(round, strokes, h)
    if (!nets || choice == null || choice === wolf) return
    const pack = choice === 'lone' ? [wolf] : [wolf, choice]
    const others = round.players.map((_, p) => p).filter((p) => !pack.includes(p))
    const best = (side: number[]) => Math.min(...side.map((p) => nets[p]))
    const diff = best(pack) - best(others)
    if (diff === 0) return
    if (choice === 'lone') {
      if (diff < 0) points[wolf] += value.lone
      else for (const p of others) points[p] += value.loneLoss
    } else {
      for (const p of diff < 0 ? pack : others) points[p] += diff < 0 ? value.pair : value.others
    }
  })
  return { kind: 'points', unit: 'points', points, carried: 0 }
}

export const wolf: GameDef = {
  id: 'wolf',
  people: [4],
  teams: () => false,
  needs18: false,
  extraInput: true,
  formats: false,
  strokes: 'offLow',
  defaultAllowance: () => 100,
  score,
}
