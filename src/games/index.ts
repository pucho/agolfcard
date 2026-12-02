import { DEFAULT_WOLF_POINTS, type GameConfig, type GameFormat, type GameId, type Round } from '../lib/round'
import { fourball } from './fourball'
import { foursomes, greensomes } from './foursomes'
import { match } from './match'
import { nassau } from './nassau'
import { nines } from './nines'
import { sixes } from './sixes'
import { skins } from './skins'
import { stableford } from './stableford'
import { gameStrokes } from './strokes'
import { wolf } from './wolf'
import type { GameDef, GameResult } from './types'

/** Every game, in the order the setup screen offers them. */
export const games: GameDef[] = [
  stableford,
  skins,
  match,
  nassau,
  nines,
  fourball,
  sixes,
  wolf,
  foursomes,
  greensomes,
]

export function findGame(id: GameId | null | undefined): GameDef | undefined {
  return games.find((g) => g.id === id)
}

/** The games that fit this many people and this round length. */
export function gamesFor(people: number, fullRound: boolean): GameDef[] {
  return games.filter((g) => g.people.includes(people) && (fullRound || !g.needs18))
}

/** The three ways four people split into two pairs. */
export const PAIRINGS: [number[], number[]][] = [
  [[0, 1], [2, 3]],
  [[0, 2], [1, 3]],
  [[0, 3], [1, 2]],
]

export function defaultGame(def: GameDef, people: number, format: GameFormat = 'match'): GameConfig {
  return {
    id: def.id,
    net: true,
    allowance: def.defaultAllowance(format),
    format,
    teams: def.teams(people) ? PAIRINGS[0] : null,
    wolfPoints: { ...DEFAULT_WOLF_POINTS },
    members: null,
  }
}

export function scoreGame(round: Round): GameResult | null {
  const def = findGame(round.game?.id)
  return def && round.game ? def.score(round, round.game) : null
}

/** The strokes the round's game gives on each hole, for the dots; null without a game. */
export function strokesInGame(round: Round): number[][] | null {
  const def = findGame(round.game?.id)
  return def && round.game ? gameStrokes(round, round.game, def.strokes) : null
}

/** Points per player for the settle-up table; null when the game has no points. */
export function settlePoints(round: Round, result: GameResult): number[] | null {
  const zero = round.players.map(() => 0)
  const award = (points: number[], lead: number, over: boolean, sides: [number[], number[]]) => {
    if (!over || lead === 0) return
    for (const p of sides[lead > 0 ? 0 : 1]) points[p] += 1
  }
  switch (result.kind) {
    case 'points':
      return result.points
    case 'match':
      award(zero, result.status.lead, result.status.over, result.sides)
      return zero
    case 'nassau':
      for (const m of [result.front, result.back, result.overall]) award(zero, m.lead, m.over, result.sides)
      return zero
    case 'teamTotal':
      return null
  }
}

export type { GameDef, GameResult, MatchStatus } from './types'
