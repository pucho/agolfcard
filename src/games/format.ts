import type { Round } from '../lib/round'
import { rel } from '../lib/totals'
import type { Strings } from '../strings'
import type { GameResult, MatchStatus } from './types'

/** "Fran" for one player, "Fran/Ana" for a pair. */
export function sideName(round: Round, side: number[]): string {
  return side.map((p) => round.players[p].name).join('/')
}

/** A match as it is called: "2 up thru 5", "all square", "dormie", "3 & 2". */
export function matchText(status: MatchStatus, names: [string, string], s: Strings): string {
  const { lead, thru, toPlay, over } = status
  if (thru === 0) return s.match.notStarted
  const up = Math.abs(lead)
  const leader = names[lead > 0 ? 0 : 1]
  if (over) {
    if (lead === 0) return s.match.halved
    return toPlay > 0 ? s.match.wins(leader, up, toPlay) : s.match.winsUp(leader, up)
  }
  if (lead === 0) return s.match.square(thru)
  if (up === toPlay) return s.match.dormie(leader, up)
  return s.match.up(leader, up, thru)
}

/** The game's result as short lines, for the strip under the player tiles and the copied text. */
export function resultLines(round: Round, result: GameResult, s: Strings): string[] {
  switch (result.kind) {
    case 'points':
      return [
        round.players
          .map((p, i) => `${p.name} ${result.unit === 'skins' ? result.points[i] : s.points(result.points[i])}`)
          .join(' · ') + (result.carried > 0 ? ` · ${s.carried(result.carried)}` : ''),
      ]
    case 'match':
      return [matchText(result.status, [sideName(round, result.sides[0]), sideName(round, result.sides[1])], s)]
    case 'nassau': {
      const names: [string, string] = [sideName(round, result.sides[0]), sideName(round, result.sides[1])]
      return [
        `${s.nassau.front}: ${matchText(result.front, names, s)}`,
        `${s.nassau.back}: ${matchText(result.back, names, s)}`,
        `${s.nassau.overall}: ${matchText(result.overall, names, s)}`,
      ]
    }
    case 'teamTotal':
      return result.totals.map((total, i) =>
        total.thru > 0
          ? s.teamTotal(sideName(round, result.sides[i]), rel(total.strokes - total.par), total.thru)
          : `${sideName(round, result.sides[i])} –`,
      )
  }
}

/** "Stableford · Neto · 100%" */
export function gameTitle(round: Round, s: Strings): string {
  const game = round.game
  if (!game) return s.noGame
  const bits = [s.gameNames[game.id]]
  bits.push(game.net ? `${s.scoringNet} ${game.allowance}%` : s.scoringGross)
  return bits.join(' · ')
}
