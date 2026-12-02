import { describe, expect, it } from 'vitest'
import { courses, findLayout } from '../lib/courses'
import { FIXTURE_PLAYERS } from '../lib/fixtures'
import { createRound } from '../lib/round'
import { initialDraftGame, roundInput, toPlayerSetup } from '../lib/setup'
import { strings } from '../strings'
import { resultLines } from './format'
import { teamHandicap } from './foursomes'
import { findGame, gamesFor, scoreGame, settlePoints } from './index'
import { play, withGame } from './testing'
import { wolfOn } from './wolf'

const PAR = [4, 4, 4, 4, 5, 3, 4, 4, 5, 4, 3, 5, 4, 5, 4, 4, 3, 4]

describe('Wolf', () => {
  const gross = { net: false }

  it('rotates the wolf by hole in the order the players were entered', () => {
    expect([0, 1, 2, 3, 4, 5, 17].map((i) => wolfOn(i, 4))).toEqual([0, 1, 2, 3, 0, 1, 1])
  })

  it('scores 2 each when the wolf and partner win, 3 each when the other pair wins', () => {
    const round = withGame('wolf', gross)
    play(round, 1, [4, 5, 5, 5]) // wolf Fran, partner Ana: they win
    round.wolf[0] = 1
    play(round, 2, [5, 5, 4, 5]) // wolf Ana, partner Fran: Beto and Caro win
    round.wolf[1] = 0
    expect(scoreGame(round)).toMatchObject({ kind: 'points', points: [2, 2, 3, 3] })
  })

  it('scores 4 for a lone wolf who wins, and 1 to each of the others when the wolf loses', () => {
    const round = withGame('wolf', gross)
    play(round, 3, [5, 5, 3, 5]) // wolf Beto, alone, wins
    round.wolf[2] = 'lone'
    play(round, 4, [4, 5, 5, 6]) // wolf Caro, alone, loses
    round.wolf[3] = 'lone'
    expect(scoreGame(round)).toMatchObject({ points: [1, 1, 5, 0] })
  })

  it('scores nothing on a halved hole, or before the choice is made', () => {
    const round = withGame('wolf', gross)
    play(round, 1, [4, 5, 4, 5]) // wolf Fran with Ana: better balls 4 and 4
    round.wolf[0] = 1
    play(round, 2, [3, 5, 5, 5]) // no choice yet
    expect(scoreGame(round)).toMatchObject({ points: [0, 0, 0, 0] })
  })

  it('uses the point values stored with the round', () => {
    const round = withGame('wolf', { ...gross, wolfPoints: { pair: 1, others: 2, lone: 6, loneLoss: 2 } })
    play(round, 1, [3, 5, 5, 5])
    round.wolf[0] = 'lone'
    play(round, 2, [5, 5, 4, 5])
    round.wolf[1] = 3 // Ana with Caro lose to Fran and Beto
    expect(scoreGame(round)).toMatchObject({ points: [8, 0, 2, 0] })
  })

  it('adds up a full round with one choice per hole', () => {
    const round = withGame('wolf', gross)
    // Every wolf goes alone and birdies; the others make par. Each is wolf on 4 or 5 holes.
    PAR.forEach((p, i) => {
      play(round, i + 1, [0, 1, 2, 3].map((player) => (player === i % 4 ? p - 1 : p)))
      round.wolf[i] = 'lone'
    })
    const result = scoreGame(round)!
    // Holes 1-18: Fran and Ana are wolf five times, Beto and Caro four times.
    expect(result).toMatchObject({ points: [20, 20, 16, 16] })
    expect(settlePoints(round, result)).toEqual([20, 20, 16, 16])
    expect(findGame('wolf')!.extraInput).toBe(true)
  })

  it('plays net off the lowest handicap', () => {
    const round = withGame('wolf')
    // Hole 2, SI 1: strokes off Beto are Fran 1, Ana 1, Beto 0, Caro 2. Wolf is Ana, with Caro.
    play(round, 2, [5, 6, 4, 5]) // nets 4, 5, 4, 3: Ana and Caro win on Caro's ball
    round.wolf[1] = 3
    expect(scoreGame(round)).toMatchObject({ points: [0, 2, 0, 2] })
  })
})

describe('Foursomes and greensomes', () => {
  it('works out the team handicap', () => {
    // Foursomes: half the combined handicaps.
    expect(teamHandicap('foursomes', 16, 17)).toBe(17) // 16.5 rounds up
    expect(teamHandicap('foursomes', -1, 34)).toBe(17) // 16.5
    expect(teamHandicap('foursomes', 10, 20)).toBe(15)
    // Greensomes: 60% of the lower plus 40% of the higher.
    expect(teamHandicap('greensomes', 16, 17)).toBe(16) // 9.6 + 6.8 = 16.4
    expect(teamHandicap('greensomes', 34, -1)).toBe(13) // −0.6 + 13.6 = 13
    expect(teamHandicap('greensomes', 10, 20)).toBe(14)
    expect(teamHandicap('foursomes', null, 12)).toBeNull()
  })

  function teamRound(id: 'foursomes' | 'greensomes', pairing = 0, format: 'match' | 'total' = 'match') {
    const course = courses[0]
    const layout = findLayout(course, 'main')
    const drafts = FIXTURE_PLAYERS.map((p, key) => ({ key, name: p.name, index: String(p.index), teeId: p.teeId, hcp: null }))
    const input = roundInput(
      findGame(id),
      { ...initialDraftGame(), pairing, format },
      drafts.map((d) => toPlayerSetup(d, layout)),
      (n) => `Jugador ${n}`,
    )
    return createRound({ id: 'team', now: 1, course, layout, length: '18', defaultName: (n) => `Jugador ${n}`, ...input })
  }

  it('sets the round up with one counter per team', () => {
    const round = teamRound('foursomes')
    expect(round.players.map((p) => [p.name, p.hcp, p.tee.id])).toEqual([
      ['Fran/Ana', 17, 'azul'],
      ['Beto/Caro', 17, 'blanca'],
    ])
    expect(round.scores).toHaveLength(2)
    expect(round.game).toMatchObject({
      id: 'foursomes',
      teams: [[0], [1]],
      members: [['Fran', 'Ana'], ['Beto', 'Caro']],
    })
    const other = teamRound('greensomes', 1)
    expect(other.players.map((p) => [p.name, p.hcp])).toEqual([
      ['Fran/Beto', 6], // 60% of −1 plus 40% of 16 = 5.8
      ['Ana/Caro', 24], // 60% of 17 plus 40% of 34 = 23.8
    ])
  })

  it('plays match play with one score per team, strokes off the lower team handicap', () => {
    const round = teamRound('greensomes', 1) // Fran/Beto 6 against Ana/Caro 24: 18 strokes, one a hole
    play(round, 1, [4, 5]) // net 4 and 4: halved
    play(round, 2, [4, 4]) // net 4 and 3: Ana/Caro win
    const result = scoreGame(round)!
    expect(resultLines(round, result, strings.es)).toEqual(['Ana/Caro 1 arriba en 2'])
    expect(settlePoints(round, result)).toEqual([0, 0])
  })

  it('or adds up each team against par', () => {
    const round = teamRound('foursomes', 0, 'total') // both teams 17: no strokes either way
    play(round, 1, [5, 4])
    play(round, 2, [4, 6])
    expect(resultLines(round, scoreGame(round)!, strings.es)).toEqual(['Fran/Ana +1 en 2', 'Beto/Caro +2 en 2'])
  })

  it('is offered to four people, alongside every other four-player game', () => {
    expect(gamesFor(4, true).map((g) => g.id)).toEqual([
      'stableford',
      'skins',
      'nassau',
      'fourball',
      'sixes',
      'wolf',
      'foursomes',
      'greensomes',
    ])
    expect(gamesFor(4, false).map((g) => g.id)).toEqual(['stableford', 'skins', 'fourball', 'wolf', 'foursomes', 'greensomes'])
  })
})
