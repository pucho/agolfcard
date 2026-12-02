import { describe, expect, it } from 'vitest'
import { strings } from '../strings'
import { matchText, resultLines } from './format'
import { PAIRINGS, findGame, gamesFor, scoreGame, settlePoints } from './index'
import { matchStatus } from './match'
import { gameStrokes } from './strokes'
import { play, withGame } from './testing'

const PAR = [4, 4, 4, 4, 5, 3, 4, 4, 5, 4, 3, 5, 4, 5, 4, 4, 3, 4]
const CGU_SI = [15, 1, 7, 11, 5, 9, 13, 17, 3, 2, 10, 12, 14, 6, 18, 16, 4, 8]
const names: [string, string] = ['Fran', 'Ana']
const say = (holes: (number | null)[]) => matchText(matchStatus(holes), names, strings.en)
const holes = (played: number[]) => [...played, ...new Array<null>(18 - played.length).fill(null)]

describe('matchStatus', () => {
  it('reads "N up thru X" and "all square"', () => {
    expect(say(holes([]))).toBe('Not started')
    expect(say(holes([1, 0, 1, -1, 1]))).toBe('Fran 2 up thru 5')
    expect(say(holes([1, -1]))).toBe('All square thru 2')
    expect(say(holes([-1, 0, 0]))).toBe('Ana 1 up thru 3')
  })

  it('ends "3 & 2" on the 16th, and ignores the holes after it', () => {
    // Fran wins three of the first fifteen and the rest are halved: 3 up with 3 to play.
    const fifteen = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]
    expect(matchStatus(holes(fifteen))).toEqual({ lead: 3, thru: 15, toPlay: 3, over: false })
    expect(say(holes(fifteen))).toBe('Fran dormie 3')
    // The 16th is halved: 3 up with 2 to play.
    const sixteen = [...fifteen, 0]
    expect(matchStatus(holes(sixteen))).toEqual({ lead: 3, thru: 16, toPlay: 2, over: true })
    expect(say(holes(sixteen))).toBe('Fran wins 3 & 2')
    expect(matchStatus([...sixteen, -1, -1])).toEqual({ lead: 3, thru: 16, toPlay: 2, over: true })
  })

  it('reads dormie, a win on the last green and a halved match', () => {
    expect(say(holes([...new Array(16).fill(0), 1]))).toBe('Fran dormie 1')
    expect(say([...new Array(17).fill(0), 1])).toBe('Fran wins 1 up')
    expect(say([...new Array(16).fill(0), -1, -1])).toBe('Ana wins 2 up')
    expect(say(new Array(18).fill(0))).toBe('Halved')
    expect(matchText(matchStatus(holes([1, 1])), names, strings.es)).toBe('Fran 2 arriba en 2')
    expect(matchText(matchStatus([...new Array(15).fill(-1), null, null, null]), names, strings.es)).toBe(
      'Ana gana 10 y 8',
    )
  })

  it('skips a hole that is not finished yet', () => {
    expect(matchStatus(holes([1, null as unknown as number, 1]))).toMatchObject({ lead: 2, thru: 2, toPlay: 16 })
  })
})

describe('Match play', () => {
  it('gives the higher handicap the full difference, by stroke index', () => {
    // Fran 16, Ana 17: Ana gets one stroke, on stroke index 1 (hole 2).
    const round = withGame('match', {}, false, 2)
    expect(gameStrokes(round, round.game!, 'offLow')).toEqual([
      CGU_SI.map(() => 0),
      CGU_SI.map((si) => (si === 1 ? 1 : 0)),
    ])
    play(round, 1, [4, 5]) // Fran wins
    play(round, 2, [4, 5]) // Ana's stroke halves it
    play(round, 3, [5, 4]) // Ana wins
    const result = scoreGame(round)!
    expect(result).toMatchObject({ kind: 'match', sides: [[0], [1]], status: { lead: 0, thru: 3, toPlay: 15, over: false } })
    expect(resultLines(round, result, strings.es)).toEqual(['Iguales en 3'])
  })

  it('finishes 3 & 2 and awards the point for the settle-up', () => {
    const round = withGame('match', { net: false }, false, 2)
    PAR.slice(0, 16).forEach((p, i) => play(round, i + 1, [p, [0, 3, 6].includes(i) ? p + 1 : p]))
    const result = scoreGame(round)!
    expect(resultLines(round, result, strings.en)).toEqual(['Fran wins 3 & 2'])
    expect(settlePoints(round, result)).toEqual([1, 0])
  })

  it('is offered to two players only', () => {
    expect(gamesFor(2, true).map((g) => g.id)).toEqual(['stableford', 'skins', 'match', 'nassau'])
    expect(gamesFor(3, true).map((g) => g.id)).not.toContain('match')
  })
})

describe('Nassau', () => {
  it('runs three matches: front, back and overall', () => {
    const round = withGame('nassau', { net: false }, false, 2)
    // Front: Fran wins holes 1 and 2, the rest halved. Back: Ana wins 10, 11 and 12, the rest halved.
    PAR.forEach((p, i) => play(round, i + 1, [i < 2 ? p - 1 : p, i >= 9 && i < 12 ? p - 1 : p]))
    const result = scoreGame(round)!
    expect(result).toMatchObject({
      kind: 'nassau',
      // 2 up after eight holes of the nine: over with one to play.
      front: { lead: 2, thru: 8, toPlay: 1, over: true },
      // 3 up after seven holes of the nine: over with two to play.
      back: { lead: -3, thru: 7, toPlay: 2, over: true },
      // 2 up, then three lost: one down, settled on the last hole.
      overall: { lead: -1, thru: 18, toPlay: 0, over: true },
    })
    expect(resultLines(round, result, strings.en)).toEqual([
      'Front: Fran wins 2 & 1',
      'Back: Ana wins 3 & 2',
      'Overall: Ana wins 1 up',
    ])
    // One point per match won.
    expect(settlePoints(round, result)).toEqual([1, 2])
  })

  it('needs a full 18 holes, and pairs up four players', () => {
    expect(gamesFor(2, false).map((g) => g.id)).not.toContain('nassau')
    expect(gamesFor(3, true).map((g) => g.id)).not.toContain('nassau')
    expect(findGame('nassau')!.teams(4)).toBe(true)
    expect(findGame('nassau')!.teams(2)).toBe(false)
    const round = withGame('nassau', { net: false, teams: PAIRINGS[1] })
    play(round, 1, [5, 4, 5, 5]) // Ana's 4 wins it for Ana/Caro against Fran/Beto
    expect(resultLines(round, scoreGame(round)!, strings.en)[0]).toBe('Front: Ana/Caro 1 up thru 1')
  })
})

describe('Fourball better ball', () => {
  it('defaults to 90% for match play and 85% for a team total', () => {
    const def = findGame('fourball')!
    expect(def.defaultAllowance('match')).toBe(90)
    expect(def.defaultAllowance('total')).toBe(85)
    expect(withGame('fourball').game).toMatchObject({ allowance: 90, format: 'match', teams: [[0, 1], [2, 3]] })
  })

  it('takes 90% of each handicap, then strokes off the lowest of the four', () => {
    // 90% of 16, 17, −1, 34 → 14, 15, −1, 31. Off the lowest: 15, 16, 0, 32.
    const round = withGame('fourball')
    const strokes = gameStrokes(round, round.game!, 'offLow')
    expect(strokes.map((row) => row.reduce((a, b) => a + b, 0))).toEqual([15, 16, 0, 32])
    // Hole 15 is stroke index 18: only Caro (32 = 18 + 14) still gets one there.
    expect(strokes.map((row) => row[14])).toEqual([0, 0, 0, 1])
    // Hole 2 is stroke index 1: Caro two, Fran and Ana one, Beto none.
    expect(strokes.map((row) => row[1])).toEqual([1, 1, 0, 2])
  })

  it('scores each hole on the better net ball of the side', () => {
    const round = withGame('fourball') // Fran/Ana against Beto/Caro
    play(round, 2, [5, 6, 4, 7]) // nets 4, 5 | 4, 5: halved
    play(round, 15, [4, 5, 5, 5]) // nets 4, 5 | 5, 4: halved
    play(round, 1, [4, 6, 4, 6]) // SI 15: Fran 3, Ana 5 | Beto 4, Caro 4: Fran/Ana win
    const result = scoreGame(round)!
    expect(result).toMatchObject({ kind: 'match', status: { lead: 1, thru: 3 } })
    expect(resultLines(round, result, strings.es)).toEqual(['Fran/Ana 1 arriba en 3'])
  })

  it('waits for all four balls before a hole counts', () => {
    const round = withGame('fourball')
    round.scores[0][0] = 3
    round.scores[2][0] = 4
    round.scores[3][0] = 4
    expect(scoreGame(round)).toMatchObject({ status: { thru: 0 } })
  })

  it('adds up a team total against par at 85%', () => {
    // 85% of 16, 17, −1, 34 → 14, 14, −1, 29. Off the lowest: 15, 15, 0, 30.
    const round = withGame('fourball', { format: 'total', allowance: 85 })
    play(round, 1, [5, 6, 4, 6]) // SI 15: nets 4, 5 | 4, 5 → 4 and 4 on a par 4
    play(round, 2, [5, 6, 5, 7]) // SI 1: nets 4, 5 | 5, 5 → 4 and 5 on a par 4
    const result = scoreGame(round)!
    expect(result).toMatchObject({
      kind: 'teamTotal',
      totals: [
        { strokes: 8, par: 8, thru: 2 },
        { strokes: 9, par: 8, thru: 2 },
      ],
    })
    expect(resultLines(round, result, strings.es)).toEqual(['Fran/Ana E en 2', 'Beto/Caro +1 en 2'])
    expect(settlePoints(round, result)).toBeNull()
  })
})
