import { playingHandicap, strokesPerHole } from './handicap'
import { type Round, layoutHoleCount, roundHoles } from './round'

export interface NineTotal {
  key: 'out' | 'in'
  strokes: number
  par: number
  /** Holes with a score. */
  thru: number
  /** Par of the whole nine, scored or not. */
  ninePar: number
}

export interface PlayerTotal {
  strokes: number
  /** Par of the holes scored so far, on this player's tee. */
  par: number
  thru: number
  /** Strokes received on the holes scored so far. */
  received: number
  /** Handicap played off this round; null when none was entered. */
  playingHcp: number | null
  /** Net score against par; null without a handicap or a score. */
  netToPar: number | null
  nines: NineTotal[]
}

export type ScoreMark = 'under' | 'bogey' | 'double' | null

/** The nines in play, as hole positions from 0. */
export function nineSegments(round: Round): { key: 'out' | 'in'; holes: number[] }[] {
  const holes = roundHoles(round)
  if (layoutHoleCount(round) <= 9) return [{ key: 'out', holes }]
  const out = holes.filter((h) => h < 9)
  const back = holes.filter((h) => h >= 9)
  const segments: { key: 'out' | 'in'; holes: number[] }[] = []
  if (out.length) segments.push({ key: 'out', holes: out })
  if (back.length) segments.push({ key: 'in', holes: back })
  return segments
}

export function playerPlayingHandicap(round: Round, player: number): number | null {
  return playingHandicap(round.players[player].hcp, roundHoles(round).length, layoutHoleCount(round))
}

/**
 * Strokes a player receives on each hole of the layout. Holes outside the
 * round get zero. Uses the stroke indexes of the player's own tee.
 */
export function playerStrokes(round: Round, player: number): number[] {
  return spreadStrokes(round, player, playerPlayingHandicap(round, player))
}

/** Spreads any handicap over the holes in play, by the stroke indexes of the player's tee. */
export function spreadStrokes(round: Round, player: number, hcp: number | null): number[] {
  const holes = roundHoles(round)
  const si = round.players[player].tee.strokeIndex
  const perHole = strokesPerHole(
    hcp,
    holes.map((h) => si[h]),
  )
  const result = new Array<number>(layoutHoleCount(round)).fill(0)
  holes.forEach((h, i) => {
    result[h] = perHole[i]
  })
  return result
}

export function roundTotals(round: Round): PlayerTotal[] {
  const segments = nineSegments(round)
  return round.players.map((player, p) => {
    const par = player.tee.par
    const scores = round.scores[p]
    const strokes = playerStrokes(round, p)
    const total = { strokes: 0, par: 0, thru: 0, received: 0 }
    const nines = segments.map((segment) => {
      const nine: NineTotal = { key: segment.key, strokes: 0, par: 0, thru: 0, ninePar: 0 }
      for (const h of segment.holes) {
        nine.ninePar += par[h]
        const score = scores[h]
        if (score == null) continue
        nine.strokes += score
        nine.par += par[h]
        nine.thru += 1
        total.received += strokes[h]
      }
      total.strokes += nine.strokes
      total.par += nine.par
      total.thru += nine.thru
      return nine
    })
    const playingHcp = playerPlayingHandicap(round, p)
    return {
      ...total,
      playingHcp,
      netToPar: total.thru > 0 && playingHcp != null ? total.strokes - total.received - total.par : null,
      nines,
    }
  })
}

/** The leader is whoever is lowest against par, gross. Ties all lead. */
export function leaderFlags(totals: PlayerTotal[]): boolean[] {
  let best: number | null = null
  for (const t of totals) {
    if (t.thru === 0) continue
    const d = t.strokes - t.par
    if (best == null || d < best) best = d
  }
  return totals.map((t) => t.thru > 0 && t.strokes - t.par === best)
}

/** Score against par the way a card shows it: E, +3, -2. */
export function rel(diff: number): string {
  if (diff === 0) return 'E'
  return diff > 0 ? `+${diff}` : String(diff)
}

/** Circle for under par, square for bogey, double square for double or worse. */
export function scoreMark(score: number | null, par: number): ScoreMark {
  if (score == null) return null
  const d = score - par
  if (d < 0) return 'under'
  if (d === 1) return 'bogey'
  if (d >= 2) return 'double'
  return null
}

/** Putts over the holes in play; null when the round is not counting putts. */
export function puttsTotal(round: Round, player: number): number | null {
  if (!round.putts) return null
  return roundHoles(round).reduce((sum, h) => sum + (round.putts![player][h] ?? 0), 0)
}
