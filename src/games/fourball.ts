import { type GameConfig, type Round, roundHoles } from '../lib/round'
import { holeResults, matchStatus, sidesOf, teamTotals } from './match'
import { gameStrokes } from './strokes'
import type { GameDef, GameResult } from './types'

/**
 * Fourball better ball, two against two. Each side's score on a hole is the
 * lower net score of its two players, with strokes taken off the lowest of
 * the four handicaps. Played as match play or as a team total against par.
 */
function score(round: Round, options: GameConfig = round.game!): GameResult {
  const strokes = gameStrokes(round, options, 'offLow')
  const sides = sidesOf(options)
  if (options.format === 'total') return teamTotals(round, strokes, sides)
  return { kind: 'match', sides, status: matchStatus(holeResults(round, strokes, sides, roundHoles(round))) }
}

export const fourball: GameDef = {
  id: 'fourball',
  people: [4],
  teams: () => true,
  needs18: false,
  extraInput: false,
  formats: true,
  strokes: 'offLow',
  // World Handicap System: 90% for fourball match play, 85% for fourball stroke play.
  defaultAllowance: (format) => (format === 'total' ? 85 : 90),
  score,
}
