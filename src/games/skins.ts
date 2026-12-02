import { type GameConfig, type Round, roundHoles } from '../lib/round'
import { allNets, gameStrokes } from './strokes'
import type { GameDef, GameResult } from './types'

/**
 * The lowest score on a hole wins one skin, plus any carried. A tie for
 * lowest carries the skin to the next hole. Skins still carried after the
 * last hole stay unclaimed. Holes count once every player has a score.
 */
function score(round: Round, options: GameConfig = round.game!): GameResult {
  const strokes = gameStrokes(round, options, 'offLow')
  const points = round.players.map(() => 0)
  let carried = 0
  for (const h of roundHoles(round)) {
    const nets = allNets(round, strokes, h)
    if (!nets) continue
    const low = Math.min(...nets)
    const winners = nets.flatMap((n, p) => (n === low ? [p] : []))
    if (winners.length === 1) {
      points[winners[0]] += 1 + carried
      carried = 0
    } else {
      carried += 1
    }
  }
  return { kind: 'points', unit: 'skins', points, carried }
}

export const skins: GameDef = {
  id: 'skins',
  people: [2, 3, 4],
  teams: () => false,
  needs18: false,
  extraInput: false,
  formats: false,
  strokes: 'offLow',
  defaultAllowance: () => 100,
  score,
}
