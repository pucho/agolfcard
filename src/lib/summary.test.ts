import { describe, expect, it } from 'vitest'
import { strings } from '../strings'
import { fixtureRound } from './fixtures'
import { summary } from './summary'

describe('summary', () => {
  it('gives the course, tees, totals and a hole-by-hole table', () => {
    const text = summary(fixtureRound(), strings.es)
    const lines = text.split('\n')
    expect(lines.slice(0, 7)).toEqual([
      'Club de Golf del Uruguay, 18 hoyos, 1/12/2026',
      'Fran (Azul): 83 (+10) en 18, ida 46, vuelta 37, neto -6, hcp 16, índice 12,3',
      'Ana (Roja): 109 (+36) en 18, ida 55, vuelta 54, neto +19, hcp 17, índice 20',
      'Beto (Blanca): 72 (-1) en 18, ida 36, vuelta 36, neto E, hcp +1, índice 0',
      'Caro (Dorada): 108 (+35) en 18, ida 54, vuelta 54, neto +1, hcp 34, índice 31,4',
      '',
      'Hoyo Par Fran     Ana      Beto     Caro',
    ])
    expect(lines[7]).toBe('1    4   5        6        4        6')
    expect(lines[12]).toBe('6    3   4        5        2        6')
    expect(lines[24]).toBe('18   4   4        6        4        6')
    expect(lines).toHaveLength(25)
  })

  it('lists only the holes with a score and says when a player has none', () => {
    const round = fixtureRound('18', false)
    round.scores[0][0] = 5
    round.scores[0][2] = 4
    expect(summary(round, strings.es)).toBe(
      [
        'Club de Golf del Uruguay, 18 hoyos, 1/12/2026',
        // Holes 1 and 3 are stroke indexes 15 and 7: one stroke each off 16.
        'Fran (Azul): 9 (+1) en 2, ida 9, vuelta -, neto -1, hcp 16, índice 12,3',
        'Ana (Roja): sin resultado, hcp 17, índice 20',
        'Beto (Blanca): sin resultado, hcp +1, índice 0',
        'Caro (Dorada): sin resultado, hcp 34, índice 31,4',
        '',
        'Hoyo Par Fran     Ana      Beto     Caro',
        '1    4   5        -        -        -',
        '3    4   4        -        -        -',
      ].join('\n'),
    )
  })

  it('names the nine and uses the halved handicap on a nine-hole round', () => {
    const lines = summary(fixtureRound('back'), strings.es).split('\n')
    expect(lines[0]).toBe('Club de Golf del Uruguay, Vuelta, 1/12/2026')
    expect(lines[1]).toBe('Fran (Azul): 37 (+1) en 9, neto -7, hcp 8, índice 12,3')
    expect(lines[7]).toBe('10   4   5        6        4        6')
    expect(lines).toHaveLength(16)
  })

  it('is available in English from the same strings file', () => {
    expect(summary(fixtureRound(), strings.en).split('\n')[1]).toBe(
      'Fran (Azul): 83 (+10) thru 18, out 46, in 37, net -6, hcp 16, index 12.3',
    )
  })
})
