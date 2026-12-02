import { type GameConfig, type Round, roundHoles } from '../lib/round'
import { betterBall, gameStrokes } from './strokes'
import type { GameDef, GameResult, MatchStatus } from './types'

/**
 * Where a match stands after the holes given, in playing order.
 * Each hole is 1 (first side won), -1 (second side won), 0 (halved) or null
 * (not finished). The match stops once the lead is larger than the holes
 * left; later holes are ignored.
 */
export function matchStatus(holes: (number | null)[]): MatchStatus {
  let lead = 0
  let thru = 0
  for (const result of holes) {
    if (result == null) continue
    lead += result
    thru += 1
    if (Math.abs(lead) > holes.length - thru) {
      return { lead, thru, toPlay: holes.length - thru, over: true }
    }
  }
  return { lead, thru, toPlay: holes.length - thru, over: holes.length > 0 && thru === holes.length }
}

/** Who won each hole between two sides, by better ball: the lower net score wins. */
export function holeResults(
  round: Round,
  strokes: number[][],
  sides: [number[], number[]],
  holes: number[],
): (number | null)[] {
  return holes.map((h) => {
    const a = betterBall(round, strokes, sides[0], h)
    const b = betterBall(round, strokes, sides[1], h)
    if (a == null || b == null) return null
    return a < b ? 1 : a > b ? -1 : 0
  })
}

/** The two sides of a game: the chosen teams, or the first two players. */
export function sidesOf(options: GameConfig): [number[], number[]] {
  return options.teams ?? [[0], [1]]
}

/** Net (or gross) better-ball strokes against par, over the holes both sides have finished. */
export function teamTotals(round: Round, strokes: number[][], sides: [number[], number[]]): GameResult {
  const par = round.players[0].tee.par
  const totals = sides.map(() => ({ strokes: 0, par: 0, thru: 0 }))
  for (const h of roundHoles(round)) {
    const balls = sides.map((side) => betterBall(round, strokes, side, h))
    balls.forEach((ball, i) => {
      if (ball == null) return
      totals[i].strokes += ball
      totals[i].par += par[h]
      totals[i].thru += 1
    })
  }
  return { kind: 'teamTotal', sides, totals }
}

/**
 * Match play between two players. The lower handicap plays off zero and the
 * other receives the difference, given by stroke index.
 */
function score(round: Round, options: GameConfig = round.game!): GameResult {
  const strokes = gameStrokes(round, options, 'offLow')
  const sides = sidesOf(options)
  return { kind: 'match', sides, status: matchStatus(holeResults(round, strokes, sides, roundHoles(round))) }
}

export const match: GameDef = {
  id: 'match',
  people: [2],
  teams: () => false,
  needs18: false,
  extraInput: false,
  formats: false,
  strokes: 'offLow',
  defaultAllowance: () => 100,
  score,
}
