import { gameTitle, resultLines } from '../games/format'
import { scoreGame } from '../games/index'
import { type Strings, formatDate, formatDecimal, formatHandicap } from '../strings'
import { type Round, roundHoles } from './round'
import { scoreDifferential } from './differential'
import { puttsTotal, rel, roundTotals } from './totals'

function pad(value: string | number, width: number): string {
  return String(value).padEnd(width, ' ')
}

/**
 * The round as plain text: course, tees, each player's totals, then a
 * hole-by-hole table. The Par column is the first player's tee.
 */
export function summary(round: Round, s: Strings): string {
  const totals = roundTotals(round)
  const lengthLabel = round.players[0].tee.par.length <= 9 ? round.layoutName : s.length[round.length]
  const lines = [`${round.courseName}, ${lengthLabel}, ${formatDate(round.createdAt)}`]

  round.players.forEach((player, p) => {
    const total = totals[p]
    const bits: string[] = []
    if (total.thru > 0) {
      bits.push(`${total.strokes} (${rel(total.strokes - total.par)}) ${s.sum.thru(total.thru)}`)
      if (total.nines.length > 1) {
        bits.push(
          total.nines
            .map((nine) => `${nine.key === 'out' ? s.sum.out : s.sum.in} ${nine.thru > 0 ? nine.strokes : '-'}`)
            .join(', '),
        )
      }
      if (total.netToPar != null) bits.push(`${s.sum.net} ${rel(total.netToPar)}`)
      const putts = puttsTotal(round, p)
      if (putts != null) bits.push(`${s.sum.putts} ${putts}`)
    } else {
      bits.push(s.sum.noScore)
    }
    if (total.playingHcp != null) bits.push(`${s.sum.hcp} ${formatHandicap(total.playingHcp, s)}`)
    if (player.index != null) bits.push(`${s.sum.index} ${formatHandicap(player.index, s)}`)
    const differential = scoreDifferential(round, p)
    if (differential != null) bits.push(`${s.sum.differential} ${formatDecimal(differential, s)}`)
    lines.push(`${player.name} (${player.tee.name}): ${bits.join(', ')}`)
  })

  const result = scoreGame(round)
  if (result) {
    lines.push(`${s.game}: ${gameTitle(round, s)}`)
    lines.push(...resultLines(round, result, s))
  }

  const scored = roundHoles(round).filter((h) => round.scores.some((row) => row[h] != null))
  if (scored.length > 0) {
    lines.push('')
    lines.push(
      (pad(s.sum.hole, 5) + pad(s.sum.par, 4) + round.players.map((p) => pad(p.name.slice(0, 8), 9)).join('')).trimEnd(),
    )
    for (const h of scored) {
      lines.push(
        (
          pad(h + 1, 5) +
          pad(round.players[0].tee.par[h], 4) +
          round.scores.map((row) => pad(row[h] ?? '-', 9)).join('')
        ).trimEnd(),
      )
    }
  }
  return lines.join('\n')
}
