import type { GameConfig, Round } from '../lib/round'
import { playerPlayingHandicap, spreadStrokes } from '../lib/totals'

/**
 * Strokes each player receives in the game, as strokes[player][hole].
 *
 * The allowance is applied to each playing handicap first and rounded. Then,
 * for 'offLow', the lowest plays off zero and the others take the difference.
 * A gross game gives no strokes. A player with no handicap gets none.
 */
export function gameStrokes(round: Round, options: GameConfig, mode: 'own' | 'offLow'): number[][] {
  let hcps = round.players.map((_, p) => {
    const hcp = playerPlayingHandicap(round, p)
    return !options.net || hcp == null ? null : Math.round((hcp * options.allowance) / 100)
  })
  if (mode === 'offLow') {
    const known = hcps.filter((h): h is number => h != null)
    const low = known.length ? Math.min(...known) : 0
    hcps = hcps.map((h) => (h == null ? null : h - low))
  }
  return round.players.map((_, p) => spreadStrokes(round, p, hcps[p]))
}

/** Net score on a hole, or null when the player has no score there. */
export function net(round: Round, strokes: number[][], player: number, hole: number): number | null {
  const score = round.scores[player][hole]
  return score == null ? null : score - strokes[player][hole]
}

/** Every player's net on a hole, or null unless all of them have a score. */
export function allNets(round: Round, strokes: number[][], hole: number): number[] | null {
  const nets = round.players.map((_, p) => net(round, strokes, p, hole))
  return nets.every((n) => n != null) ? (nets as number[]) : null
}

/** A side's better ball on a hole; null until everyone on the side has a score. */
export function betterBall(round: Round, strokes: number[][], side: number[], hole: number): number | null {
  const nets = side.map((p) => net(round, strokes, p, hole))
  return nets.every((n) => n != null) ? Math.min(...(nets as number[])) : null
}
