import { describe, expect, it } from 'vitest'
import { fixtureRound } from './fixtures'
import { editPlayer, tapRound } from './round'
import { leaderFlags, nineSegments, playerStrokes, rel, roundTotals, scoreMark } from './totals'

const CGU_SI = [15, 1, 7, 11, 5, 9, 13, 17, 3, 2, 10, 12, 14, 6, 18, 16, 4, 8]

describe('roundTotals, full four-player round at Club de Golf del Uruguay', () => {
  const round = fixtureRound()
  const totals = roundTotals(round)

  it('works out each course handicap from the index and the tee', () => {
    expect(round.players.map((p) => p.hcp)).toEqual([16, 17, -1, 34])
  })

  it('matches the hand calculation for gross, par and holes played', () => {
    expect(totals.map((t) => t.strokes)).toEqual([83, 109, 72, 108])
    expect(totals.map((t) => t.par)).toEqual([73, 73, 73, 73])
    expect(totals.map((t) => t.thru)).toEqual([18, 18, 18, 18])
  })

  it('matches the hand calculation for out and in', () => {
    expect(totals.map((t) => t.nines.map((n) => [n.key, n.strokes, n.par]))).toEqual([
      [['out', 46, 37], ['in', 37, 36]],
      [['out', 55, 37], ['in', 54, 36]],
      [['out', 36, 37], ['in', 36, 36]],
      [['out', 54, 37], ['in', 54, 36]],
    ])
  })

  it('matches the hand calculation for strokes received and net to par', () => {
    expect(totals.map((t) => t.received)).toEqual([16, 17, -1, 34])
    expect(totals.map((t) => t.netToPar)).toEqual([-6, 19, 0, 1])
  })

  it('marks the lowest gross against par as the leader', () => {
    expect(leaderFlags(totals)).toEqual([false, false, true, false])
  })

  it('places the strokes by stroke index', () => {
    // 16: one on stroke indexes 1 to 16.
    expect(playerStrokes(round, 0)).toEqual(CGU_SI.map((si) => (si <= 16 ? 1 : 0)))
    // 34 = 18 + 16: two on stroke indexes 1 to 16, one on 17 and 18.
    expect(playerStrokes(round, 3)).toEqual(CGU_SI.map((si) => (si <= 16 ? 2 : 1)))
    // −1: gives one back on stroke index 18, which is hole 15.
    expect(playerStrokes(round, 2)).toEqual(CGU_SI.map((si) => (si === 18 ? -1 : 0)))
  })
})

describe('roundTotals, part-way through', () => {
  it('counts only the holes that have a score', () => {
    let round = fixtureRound('18', false)
    // Fran: hole 1 (par 4, SI 15) in 5, hole 2 (par 4, SI 1) in 4.
    round = tapRound(round, 0, 0, 1, 1) // first tap sets par
    round = tapRound(round, 0, 0, 1, 2) // 5
    round = tapRound(round, 0, 1, 1, 3) // par
    const [fran, ana] = roundTotals(round)
    expect(fran).toMatchObject({ strokes: 9, par: 8, thru: 2, received: 2, netToPar: -1 })
    expect(fran.nines[0]).toMatchObject({ key: 'out', strokes: 9, par: 8, thru: 2, ninePar: 37 })
    expect(fran.nines[1]).toMatchObject({ key: 'in', thru: 0, ninePar: 36 })
    expect(ana).toMatchObject({ strokes: 0, thru: 0, netToPar: null })
    expect(leaderFlags(roundTotals(round))).toEqual([true, false, false, false])
  })

  it('has no leader before anyone scores, and shares the lead on a tie', () => {
    let round = fixtureRound('18', false)
    expect(leaderFlags(roundTotals(round))).toEqual([false, false, false, false])
    round = tapRound(round, 0, 0, 1, 1)
    round = tapRound(round, 1, 0, 1, 2)
    expect(leaderFlags(roundTotals(round))).toEqual([true, true, false, false])
  })

  it('has no net score without a handicap', () => {
    const round = fixtureRound()
    round.players[0].hcp = null
    expect(roundTotals(round)[0]).toMatchObject({ strokes: 83, received: 0, playingHcp: null, netToPar: null })
  })
})

describe('a handicap corrected during the round', () => {
  it('moves the net score and the strokes, not the gross', () => {
    // Ana goes from 17 to 20: 109 − 20 − 73 = +16, and two strokes on SI 1 and 2.
    const round = editPlayer(fixtureRound(), 1, { hcp: 20 }, 1)
    const ana = roundTotals(round)[1]
    expect(ana).toMatchObject({ strokes: 109, received: 20, playingHcp: 20, netToPar: 16 })
    expect(playerStrokes(round, 1)).toEqual(CGU_SI.map((si) => (si <= 2 ? 2 : 1)))
  })
})

describe('nine-hole rounds', () => {
  it('plays the back nine off half the handicap, ranked within the nine', () => {
    const round = fixtureRound('back')
    expect(nineSegments(round)).toEqual([{ key: 'in', holes: [9, 10, 11, 12, 13, 14, 15, 16, 17] }])
    const totals = roundTotals(round)
    // Halves of 16, 17, −1 and 34. A half rounds upwards: 8.5 → 9, −0.5 → 0.
    expect(totals.map((t) => t.playingHcp)).toEqual([8, 9, 0, 17])
    // Fran bogeys hole 10 only: 37 on a par 36. Ana 54, Beto 36, Caro 54.
    expect(totals.map((t) => t.strokes)).toEqual([37, 54, 36, 54])
    expect(totals.map((t) => t.par)).toEqual([36, 36, 36, 36])
    expect(totals.map((t) => t.netToPar)).toEqual([37 - 8 - 36, 54 - 9 - 36, 0, 54 - 17 - 36])
    // Back nine stroke indexes 2,10,12,14,6,18,16,4,8. Fran's 8 strokes miss only SI 18 (hole 15).
    expect(playerStrokes(round, 0)).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1])
    // Caro's 17 = 9 + 8: two a hole, one on SI 18.
    expect(playerStrokes(round, 3).slice(9)).toEqual([2, 2, 2, 2, 2, 1, 2, 2, 2])
  })

  it('plays the front nine on holes 1 to 9 only', () => {
    const round = fixtureRound('front')
    const totals = roundTotals(round)
    expect(totals.map((t) => t.strokes)).toEqual([46, 55, 36, 54])
    expect(totals.map((t) => t.thru)).toEqual([9, 9, 9, 9])
    expect(totals[0].nines).toHaveLength(1)
    expect(totals[0].nines[0]).toMatchObject({ key: 'out', ninePar: 37 })
  })
})

describe('own par per tee', () => {
  it('scores each player against the par of their own tee', () => {
    const round = fixtureRound()
    // Ana's tee plays hole 12 as a par 6 instead of 5 (invented for the test).
    round.players[1].tee.par[11] = 6
    const totals = roundTotals(round)
    expect(totals[1].par).toBe(74)
    expect(totals[0].par).toBe(73)
  })
})

describe('rel and scoreMark', () => {
  it('writes scores against par the card way', () => {
    expect(rel(0)).toBe('E')
    expect(rel(3)).toBe('+3')
    expect(rel(-2)).toBe('-2')
  })

  it('marks under par, bogey and double bogey or worse', () => {
    expect(scoreMark(null, 4)).toBeNull()
    expect(scoreMark(4, 4)).toBeNull()
    expect(scoreMark(3, 4)).toBe('under')
    expect(scoreMark(2, 5)).toBe('under')
    expect(scoreMark(5, 4)).toBe('bogey')
    expect(scoreMark(6, 4)).toBe('double')
    expect(scoreMark(9, 4)).toBe('double')
  })
})
