import { type GameConfig, type Round, roundHoles } from '../lib/round'
import { gameStrokes, net } from './strokes'
import type { GameDef, GameResult } from './types'

/** 2 plus par minus the net score, never below zero: net par 2, net bogey 1, net birdie 3. */
export function stablefordPoints(netScore: number, par: number): number {
  return Math.max(0, 2 + par - netScore)
}

function score(round: Round, options: GameConfig = round.game!): GameResult {
  const strokes = gameStrokes(round, options, 'own')
  const points = round.players.map((player, p) => {
    let total = 0
    for (const h of roundHoles(round)) {
      const n = net(round, strokes, p, h)
      if (n != null) total += stablefordPoints(n, player.tee.par[h])
    }
    return total
  })
  return { kind: 'points', unit: 'points', points, carried: 0 }
}

export const stableford: GameDef = {
  id: 'stableford',
  people: [1, 2, 3, 4],
  teams: () => false,
  needs18: false,
  extraInput: false,
  formats: false,
  strokes: 'own',
  defaultAllowance: () => 100,
  score,
}
