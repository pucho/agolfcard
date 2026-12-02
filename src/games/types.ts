import type { GameConfig, GameFormat, GameId, Round } from '../lib/round'

/** Where a match stands. `lead` is positive when the first side is ahead. */
export interface MatchStatus {
  lead: number
  /** Holes that counted. */
  thru: number
  /** Holes still to play when the match stopped or now. */
  toPlay: number
  /** Decided, or every hole played. */
  over: boolean
}

export type GameResult =
  /** One number per player: Stableford, Nines, Sixes, Wolf points, or skins won. */
  | { kind: 'points'; unit: 'points' | 'skins'; points: number[]; carried: number }
  | { kind: 'match'; sides: [number[], number[]]; status: MatchStatus }
  | { kind: 'nassau'; sides: [number[], number[]]; front: MatchStatus; back: MatchStatus; overall: MatchStatus }
  /** Net (or gross) strokes against par per side, over the holes both sides have finished. */
  | { kind: 'teamTotal'; sides: [number[], number[]]; totals: { strokes: number; par: number; thru: number }[] }

export interface GameDef {
  id: GameId
  /** How many people can play it. */
  people: number[]
  /** Whether two sides are chosen at setup for this many people. */
  teams: (people: number) => boolean
  /** Needs a full 18 holes. */
  needs18: boolean
  /** Needs something entered per hole besides the scores. */
  extraInput: boolean
  /** Offers match play or a team total. */
  formats: boolean
  /**
   * 'own': each player takes the strokes of their own handicap.
   * 'offLow': the lowest handicap plays off zero and the rest take the difference.
   */
  strokes: 'own' | 'offLow'
  defaultAllowance: (format: GameFormat) => number
  score: (round: Round, options?: GameConfig) => GameResult
}
