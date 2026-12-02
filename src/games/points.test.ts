import { describe, expect, it } from 'vitest'
import { gamesFor, scoreGame } from './index'
import { ninesPoints } from './nines'
import { sixesSides } from './sixes'
import { play, withGame } from './testing'

const PAR = [4, 4, 4, 4, 5, 3, 4, 4, 5, 4, 3, 5, 4, 5, 4, 4, 3, 4]

describe('Nines', () => {
  it('gives 5, 3 and 1 when nobody ties', () => {
    expect(ninesPoints([4, 5, 6])).toEqual([5, 3, 1])
    expect(ninesPoints([6, 4, 5])).toEqual([1, 5, 3])
  })

  it('gives 4, 4 and 1 when two tie for best', () => {
    expect(ninesPoints([4, 4, 6])).toEqual([4, 4, 1])
  })

  it('gives 5, 2 and 2 when two tie for worst', () => {
    expect(ninesPoints([4, 5, 5])).toEqual([5, 2, 2])
  })

  it('gives 3 each when all three tie', () => {
    expect(ninesPoints([5, 5, 5])).toEqual([3, 3, 3])
  })

  it('always shares nine points on a hole', () => {
    for (const nets of [[4, 5, 6], [4, 4, 6], [4, 5, 5], [5, 5, 5]]) {
      expect(ninesPoints(nets).reduce((a, b) => a + b, 0)).toBe(9)
    }
  })

  it('adds up a round for three players, strokes off the lowest handicap', () => {
    // Fran 16, Ana 17, Beto −1 → off the lowest: 17, 18, 0.
    const round = withGame('nines', {}, false, 3)
    play(round, 1, [5, 6, 4]) // SI 15: nets 4, 5, 4 → 4, 1, 4
    play(round, 2, [5, 5, 5]) // SI 1: nets 4, 4, 5 → 4, 4, 1
    play(round, 15, [4, 5, 4]) // SI 18: Fran gets none here, Ana one: nets 4, 4, 4 → 3 each
    round.scores[0][2] = 4 // hole 3 not finished by the others: does not count
    expect(scoreGame(round)).toMatchObject({ kind: 'points', points: [11, 8, 8] })
    expect(gamesFor(3, true).map((g) => g.id)).toEqual(['stableford', 'skins', 'nines'])
  })
})

describe('Sixes', () => {
  it('rotates partners every six holes', () => {
    expect(sixesSides(0)).toEqual([[0, 1], [2, 3]])
    expect(sixesSides(5)).toEqual([[0, 1], [2, 3]])
    expect(sixesSides(6)).toEqual([[0, 2], [1, 3]])
    expect(sixesSides(11)).toEqual([[0, 2], [1, 3]])
    expect(sixesSides(12)).toEqual([[0, 3], [1, 2]])
    expect(sixesSides(17)).toEqual([[0, 3], [1, 2]])
  })

  it('gives a point to each player on the winning side, under all three pairings', () => {
    const round = withGame('sixes', { net: false })
    // Fran birdies every hole and the others make par, so Fran's side wins all 18.
    PAR.forEach((p, i) => play(round, i + 1, [p - 1, p, p, p]))
    // Fran 18. Ana partners Fran on 1-6, Beto on 7-12, Caro on 13-18: six each.
    expect(scoreGame(round)).toMatchObject({ kind: 'points', points: [18, 6, 6, 6] })
  })

  it('scores each stretch against the right opponents', () => {
    const round = withGame('sixes', { net: false })
    play(round, 1, [4, 4, 3, 5]) // A+B v C+D: Beto's 3 wins for Beto and Caro
    play(round, 7, [4, 4, 3, 5]) // A+C v B+D: Beto's 3 wins for Fran and Beto
    play(round, 13, [4, 4, 3, 5]) // A+D v B+C: Beto's 3 wins for Ana and Beto
    play(round, 14, [5, 5, 5, 5]) // halved: no points
    expect(scoreGame(round)).toMatchObject({ points: [1, 1, 3, 1] })
  })

  it('needs four players and a full 18 holes', () => {
    expect(gamesFor(4, true).map((g) => g.id)).toContain('sixes')
    expect(gamesFor(4, false).map((g) => g.id)).not.toContain('sixes')
    expect(gamesFor(3, true).map((g) => g.id)).not.toContain('sixes')
  })
})
