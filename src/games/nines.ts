import { type GameConfig, type Round, roundHoles } from '../lib/round'
import { allNets, gameStrokes } from './strokes'
import type { GameDef, GameResult } from './types'

const PLACES = [5, 3, 1]

/**
 * Nine points on a hole for three players: 5, 3 and 1 by net score. Players
 * who tie share the points of the places they fill: two tied for best take 4
 * each, two tied for worst take 2 each, and three tied take 3 each.
 */
export function ninesPoints(nets: number[]): number[] {
  return nets.map((n) => {
    const better = nets.filter((other) => other < n).length
    const tied = nets.filter((other) => other === n).length
    const shared = PLACES.slice(better, better + tied).reduce((a, b) => a + b, 0)
    return shared / tied
  })
}

function score(round: Round, options: GameConfig = round.game!): GameResult {
  const strokes = gameStrokes(round, options, 'offLow')
  const points = round.players.map(() => 0)
  for (const h of roundHoles(round)) {
    const nets = allNets(round, strokes, h)
    if (!nets) continue
    ninesPoints(nets).forEach((p, i) => (points[i] += p))
  }
  return { kind: 'points', unit: 'points', points, carried: 0 }
}

export const nines: GameDef = {
  id: 'nines',
  people: [3],
  teams: () => false,
  needs18: false,
  extraInput: false,
  formats: false,
  strokes: 'offLow',
  defaultAllowance: () => 100,
  score,
}
