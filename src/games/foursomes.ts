import { type GameConfig, type GameId, type Round, roundHoles } from '../lib/round'
import { holeResults, matchStatus, teamTotals } from './match'
import { gameStrokes } from './strokes'
import type { GameDef, GameResult } from './types'

/**
 * Foursomes and greensomes are played with one ball per team, so the round
 * is set up with one counter per team: the round's two "players" are the two
 * teams, each with its team handicap.
 */
const SIDES: [number[], number[]] = [[0], [1]]

/**
 * Team handicap from the two course handicaps: half the combined handicaps
 * for foursomes, and 60% of the lower plus 40% of the higher for greensomes.
 */
export function teamHandicap(id: GameId, a: number | null, b: number | null): number | null {
  if (a == null || b == null) return null
  const value = id === 'greensomes' ? 0.6 * Math.min(a, b) + 0.4 * Math.max(a, b) : (a + b) / 2
  const rounded = Math.round(value)
  return rounded === 0 ? 0 : rounded
}

export function isTeamBall(id: GameId | null | undefined): boolean {
  return id === 'foursomes' || id === 'greensomes'
}

function score(round: Round, options: GameConfig = round.game!): GameResult {
  const strokes = gameStrokes(round, options, 'offLow')
  if (options.format === 'total') return teamTotals(round, strokes, SIDES)
  return { kind: 'match', sides: SIDES, status: matchStatus(holeResults(round, strokes, SIDES, roundHoles(round))) }
}

const shared = {
  people: [4],
  teams: () => true,
  needs18: false,
  extraInput: true,
  formats: true,
  strokes: 'offLow' as const,
  defaultAllowance: () => 100,
  score,
}

export const foursomes: GameDef = { id: 'foursomes', ...shared }
export const greensomes: GameDef = { id: 'greensomes', ...shared }
