import { type GameConfig, type Round, roundHoles } from '../lib/round'
import { holeResults } from './match'
import { gameStrokes } from './strokes'
import type { GameDef, GameResult } from './types'

/**
 * Partners rotate every six holes, players named in the order entered:
 * A and B against C and D, then A and C against B and D, then A and D
 * against B and C.
 */
export const SIXES_ROTATION: [number[], number[]][] = [
  [[0, 1], [2, 3]],
  [[0, 2], [1, 3]],
  [[0, 3], [1, 2]],
]

/** The pairing in force on a hole, by its position in the round (from 0). */
export function sixesSides(position: number): [number[], number[]] {
  return SIXES_ROTATION[Math.min(2, Math.floor(position / 6))]
}

/** Each hole is a better-ball contest; each player on the winning side scores one point. */
function score(round: Round, options: GameConfig = round.game!): GameResult {
  const strokes = gameStrokes(round, options, 'offLow')
  const points = round.players.map(() => 0)
  roundHoles(round).forEach((h, position) => {
    const sides = sixesSides(position)
    const [won] = holeResults(round, strokes, sides, [h])
    if (won == null || won === 0) return
    for (const p of sides[won > 0 ? 0 : 1]) points[p] += 1
  })
  return { kind: 'points', unit: 'points', points, carried: 0 }
}

export const sixes: GameDef = {
  id: 'sixes',
  people: [4],
  teams: () => false,
  needs18: true,
  extraInput: false,
  formats: false,
  strokes: 'offLow',
  defaultAllowance: () => 100,
  score,
}
