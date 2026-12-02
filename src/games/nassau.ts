import { type GameConfig, type Round, roundHoles } from '../lib/round'
import { holeResults, matchStatus, sidesOf } from './match'
import { gameStrokes } from './strokes'
import type { GameDef, GameResult } from './types'

/**
 * Three matches: holes 1 to 9, 10 to 18 and 1 to 18, with strokes as in match
 * play. Two players, or two pairs playing better ball. No presses.
 */
function score(round: Round, options: GameConfig = round.game!): GameResult {
  const strokes = gameStrokes(round, options, 'offLow')
  const sides = sidesOf(options)
  const results = holeResults(round, strokes, sides, roundHoles(round))
  return {
    kind: 'nassau',
    sides,
    front: matchStatus(results.slice(0, 9)),
    back: matchStatus(results.slice(9)),
    overall: matchStatus(results),
  }
}

export const nassau: GameDef = {
  id: 'nassau',
  people: [2, 4],
  teams: (people) => people === 4,
  needs18: true,
  extraInput: false,
  formats: false,
  strokes: 'offLow',
  // Singles take the full difference; pairs play better ball at the fourball allowance.
  defaultAllowance: () => 100,
  score,
}
