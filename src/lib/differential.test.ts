import { describe, expect, it } from 'vitest'
import { scoreDifferential } from './differential'
import { fixtureRound } from './fixtures'
import { tapPutts } from './round'
import { puttsTotal } from './totals'

const PAR = [4, 4, 4, 4, 5, 3, 4, 4, 5, 4, 3, 5, 4, 5, 4, 4, 3, 4]

/** Beto plays Blanca, rated 72.2 with slope 133. */
function blanca(hcp: number, scores: number[]) {
  const round = fixtureRound()
  round.players[2].hcp = hcp
  round.scores[2] = scores
  return round
}

describe('scoreDifferential', () => {
  it('gives 21.1 for a 97 from tees rated 72.2 with slope 133 and no capped holes', () => {
    // Par 73 plus 24: a bogey on every hole and a double on six of them.
    const scores = PAR.map((p, h) => p + (h < 6 ? 2 : 1))
    expect(scores.reduce((a, b) => a + b, 0)).toBe(97)
    // 113 ÷ 133 × (97 − 72.2) = 21.07
    expect(scoreDifferential(blanca(24, scores), 2)).toBe(21.1)
  })

  it('caps a hole at net double bogey', () => {
    // Handicap 18: one stroke a hole, so the cap is par + 3. A 10 on the par-4 first counts as 7.
    const scores = PAR.map((p, h) => (h === 0 ? 10 : p + 1))
    // Gross 73 + 17 + 6 = 96; adjusted 93. 113 ÷ 133 × (93 − 72.2) = 17.67
    expect(scoreDifferential(blanca(18, scores), 2)).toBe(17.7)
    // With no strokes on that hole the cap is par + 2: scratch counts a 6. Adjusted 92 → 16.82.
    expect(scoreDifferential(blanca(0, scores), 2)).toBe(16.8)
  })

  it('is shown only for a finished 18 with a handicap and a rated tee', () => {
    const full = fixtureRound()
    expect(scoreDifferential(full, 0)).not.toBeNull()

    const unfinished = fixtureRound()
    unfinished.scores[0][17] = null
    expect(scoreDifferential(unfinished, 0)).toBeNull()

    expect(scoreDifferential(fixtureRound('back'), 0)).toBeNull()

    const noHcp = fixtureRound()
    noHcp.players[0].hcp = null
    expect(scoreDifferential(noHcp, 0)).toBeNull()

    const unrated = fixtureRound()
    unrated.players[0].tee.slope = null
    expect(scoreDifferential(unrated, 0)).toBeNull()
  })
})

describe('putts', () => {
  it('are off unless the round was set up with them', () => {
    const round = fixtureRound()
    expect(round.putts).toBeNull()
    expect(tapPutts(round, 0, 0, 1, 5)).toBe(round)
    expect(puttsTotal(round, 0)).toBeNull()
  })

  it('start at two, move by one, clear below zero and add up', () => {
    let round = fixtureRound()
    round.putts = round.players.map(() => new Array(18).fill(null))
    round = tapPutts(round, 0, 0, 1, 5) // 2
    round = tapPutts(round, 0, 0, 1, 6) // 3
    round = tapPutts(round, 0, 1, -1, 7) // first tap: 2
    round = tapPutts(round, 0, 1, -1, 8) // 1
    expect(round.putts![0].slice(0, 3)).toEqual([3, 1, null])
    expect(puttsTotal(round, 0)).toBe(4)
    expect(puttsTotal(round, 1)).toBe(0)
    round = tapPutts(round, 0, 1, -1, 9) // 0
    round = tapPutts(round, 0, 1, -1, 10) // cleared
    expect(round.putts![0][1]).toBeNull()
    expect(tapPutts(round, 0, 1, -1, 11).putts![0][1]).toBe(2)
  })
})
