import { layoutHoleCount, type Round, roundHoles } from './round'
import { spreadStrokes } from './totals'

/**
 * Estimated score differential for a finished 18-hole round:
 *   113 ÷ slope × (adjusted gross − course rating)
 * The adjusted gross caps each hole at net double bogey, which is par plus 2
 * plus the strokes received there off the full course handicap.
 *
 * Returns null unless the player has all 18 holes, a course handicap, and a
 * tee with a rating and slope. A team's shared ball has no differential.
 * This is an estimate: the federation works out the official figure.
 */
export function scoreDifferential(round: Round, player: number): number | null {
  const p = round.players[player]
  if (!p || round.game?.members) return null
  if (layoutHoleCount(round) !== 18 || roundHoles(round).length !== 18) return null
  if (p.hcp == null || p.tee.rating == null || p.tee.slope == null) return null
  const scores = round.scores[player]
  if (scores.some((s) => s == null)) return null
  const strokes = spreadStrokes(round, player, p.hcp)
  const adjusted = scores.reduce<number>((sum, s, h) => sum + Math.min(s as number, p.tee.par[h] + 2 + strokes[h]), 0)
  const value = Math.round(((113 / p.tee.slope) * (adjusted - p.tee.rating)) * 10) / 10
  return value === 0 ? 0 : value
}
