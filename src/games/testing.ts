import { fixtureRound } from '../lib/fixtures'
import type { GameConfig, GameId, Round } from '../lib/round'
import { defaultGame, findGame } from './index'

/* Helpers for the game tests. Not used by the app. */

/** The four-player fixture (handicaps 16, 17, −1, 34), with a game and without scores unless asked. */
export function withGame(id: GameId, change: Partial<GameConfig> = {}, filled = false, players = 4): Round {
  const round = fixtureRound('18', filled)
  round.players = round.players.slice(0, players)
  round.scores = round.scores.slice(0, players)
  round.game = { ...defaultGame(findGame(id)!, players), ...change }
  return round
}

/** Sets one hole's scores for every player. */
export function play(round: Round, hole: number, scores: number[]) {
  scores.forEach((s, p) => (round.scores[p][hole - 1] = s))
}
