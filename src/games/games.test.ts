import { describe, expect, it } from 'vitest'
import { fixtureRound } from '../lib/fixtures'
import type { GameConfig, GameId, Round } from '../lib/round'
import { strings } from '../strings'
import { resultLines } from './format'
import { defaultGame, findGame, gamesFor, scoreGame, settlePoints, strokesInGame } from './index'
import { stablefordPoints } from './stableford'
import { gameStrokes } from './strokes'

const CGU_SI = [15, 1, 7, 11, 5, 9, 13, 17, 3, 2, 10, 12, 14, 6, 18, 16, 4, 8]
const PAR = [4, 4, 4, 4, 5, 3, 4, 4, 5, 4, 3, 5, 4, 5, 4, 4, 3, 4]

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

describe('game strokes', () => {
  it('gives each player their own strokes, or the difference from the lowest', () => {
    const round = withGame('skins')
    const own = gameStrokes(round, round.game!, 'own')
    expect(own[0]).toEqual(CGU_SI.map((si) => (si <= 16 ? 1 : 0)))
    // Off the lowest (Beto, −1): Fran 17, Ana 18, Beto 0, Caro 35.
    const off = gameStrokes(round, round.game!, 'offLow')
    expect(off[0]).toEqual(CGU_SI.map((si) => (si <= 17 ? 1 : 0)))
    expect(off[1]).toEqual(CGU_SI.map(() => 1))
    expect(off[2]).toEqual(CGU_SI.map(() => 0))
    expect(off[3]).toEqual(CGU_SI.map((si) => (si <= 17 ? 2 : 1)))
  })

  it('applies the allowance before taking the difference', () => {
    // 90% of 16, 17, −1, 34 → 14, 15, −1, 31. Off the lowest: 15, 16, 0, 32.
    const round = withGame('skins', { allowance: 90 })
    const off = gameStrokes(round, round.game!, 'offLow')
    expect(off.map((row) => row.reduce((a, b) => a + b, 0))).toEqual([15, 16, 0, 32])
  })

  it('gives no strokes in a gross game', () => {
    const round = withGame('skins', { net: false })
    expect(strokesInGame(round)!.flat().every((s) => s === 0)).toBe(true)
  })
})

describe('the registry', () => {
  it('offers only the games that fit the group and the round length', () => {
    expect(gamesFor(1, true).map((g) => g.id)).toEqual(['stableford'])
    expect(gamesFor(2, true).map((g) => g.id)).toContain('skins')
    expect(scoreGame(fixtureRound())).toBeNull()
  })
})

describe('Stableford', () => {
  it('scores 2 plus par minus net, never below zero', () => {
    expect(stablefordPoints(4, 4)).toBe(2)
    expect(stablefordPoints(5, 4)).toBe(1)
    expect(stablefordPoints(3, 4)).toBe(3)
    expect(stablefordPoints(2, 4)).toBe(4)
    expect(stablefordPoints(6, 4)).toBe(0)
    expect(stablefordPoints(9, 4)).toBe(0)
  })

  it('adds up the full fixture round with each player’s own strokes', () => {
    const result = scoreGame(withGame('stableford', {}, true))!
    // Fran, 16: bogey on holes 1-10, par after. A bogey with a stroke is 2, without is 1;
    // a par with a stroke is 3, without is 2. Holes 1-10 without a stroke: hole 8 (SI 17) → 9×2 + 1 = 19.
    // Holes 11-18 without a stroke: hole 15 (SI 18) → 7×3 + 2 = 23. Total 42.
    // Ana, 17: double bogey everywhere. With a stroke 1 point, without 0: 17 points.
    // Beto, −1: par is 2; birdie on 6 is 3; gives one back on hole 15 (1 point): 16×2 + 3 + 1 = 36.
    // Caro, 34: a 6 everywhere; two strokes on SI 1-16, one on 17 and 18.
    //   par 4 (11 holes): net 4 → 2, except holes 8 and 15 (one stroke, net 5) → 1: 9×2 + 2×1 = 20
    //   par 5 (4 holes): net 4 → 3: 12.   par 3 (3 holes): net 4 → 1: 3.   Total 35.
    expect(result).toEqual({ kind: 'points', unit: 'points', points: [42, 17, 36, 35], carried: 0 })
  })

  it('scores gross when the game is gross', () => {
    const result = scoreGame(withGame('stableford', { net: false }, true))!
    // Fran: 10 bogeys (1 each) and 8 pars (2 each) = 26. Ana 0. Beto 17×2 + 3 = 37. Caro: a 6 scores only on the par 5s (1 each) = 4.
    expect(result.kind === 'points' && result.points).toEqual([26, 0, 37, 4])
  })

  it('works for one player and reads as a line of text', () => {
    const round = withGame('stableford', {}, false, 1)
    play(round, 2, [4]) // SI 1, one stroke: net birdie
    const result = scoreGame(round)!
    expect(resultLines(round, result, strings.es)).toEqual(['Fran 3 pts'])
    expect(settlePoints(round, result)).toEqual([3])
  })
})

describe('Skins', () => {
  const gross = { net: false }

  it('carries a tied hole over, three holes running', () => {
    const round = withGame('skins', gross)
    play(round, 1, [4, 4, 5, 5]) // tied for lowest: carries
    play(round, 2, [5, 4, 4, 6]) // tied again: two carried
    let result = scoreGame(round)!
    expect(result).toMatchObject({ points: [0, 0, 0, 0], carried: 2 })
    play(round, 3, [5, 5, 3, 5]) // Beto wins three skins
    result = scoreGame(round)!
    expect(result).toMatchObject({ unit: 'skins', points: [0, 0, 3, 0], carried: 0 })
    expect(resultLines(round, result, strings.en)).toEqual(['Fran 0 · Ana 0 · Beto 3 · Caro 0'])
  })

  it('leaves skins unclaimed when the last hole is tied', () => {
    const round = withGame('skins', gross)
    PAR.forEach((p, i) => play(round, i + 1, i === 0 ? [p - 1, p, p, p] : [p, p, p, p]))
    const result = scoreGame(round)!
    expect(result).toMatchObject({ points: [1, 0, 0, 0], carried: 17 })
    expect(resultLines(round, result, strings.es)[0]).toMatch(/17 skins en juego$/)
  })

  it('waits for every player before a hole counts', () => {
    const round = withGame('skins', gross)
    round.scores[0][0] = 3
    round.scores[1][0] = 4
    expect(scoreGame(round)).toMatchObject({ points: [0, 0, 0, 0], carried: 0 })
  })

  it('uses strokes off the lowest handicap when net', () => {
    const round = withGame('skins')
    // Hole 2 is stroke index 1: Caro gets two, Fran and Ana one, Beto none.
    play(round, 2, [5, 5, 4, 5]) // nets 4, 4, 4, 3: Caro wins
    expect(scoreGame(round)).toMatchObject({ points: [0, 0, 0, 1] })
  })
})
