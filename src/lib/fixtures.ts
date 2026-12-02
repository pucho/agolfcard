import { courses, findLayout, findTee, sum, teePar } from './courses'
import { courseHandicap } from './handicap'
import { type Round, type RoundLength, createRound } from './round'

/**
 * A full four-player round at Club de Golf del Uruguay, used by the tests and
 * as the hand-calculated example for the scoring screen.
 *
 * Par 73 (out 37, in 36). Course handicaps from the index and the tee:
 *   Fran  Azul    12.3 × 137 ÷ 113 + (73.8 − 73) = 15.71  → 16
 *   Ana   Roja    20.0 × 123 ÷ 113 + (68.4 − 73) = 17.17  → 17
 *   Beto  Blanca   0.0 × 133 ÷ 113 + (72.2 − 73) = −0.80  → −1  (gives one back on SI 18)
 *   Caro  Dorada  31.4 × 129 ÷ 113 + (70.7 − 73) = 33.55  → 34
 *
 * Scores:
 *   Fran  bogey on holes 1 to 10, par on the rest   → 83 (+10), out 46, in 37, net −6
 *   Ana   double bogey on every hole                → 109 (+36), out 55, in 54, net +19
 *   Beto  par on every hole, birdie on hole 6       → 72 (−1), out 36, in 36, net E
 *   Caro  a 6 on every hole                         → 108 (+35), out 54, in 54, net +1
 */
export const FIXTURE_PLAYERS = [
  { name: 'Fran', index: 12.3, teeId: 'azul' },
  { name: 'Ana', index: 20, teeId: 'roja' },
  { name: 'Beto', index: 0, teeId: 'blanca' },
  { name: 'Caro', index: 31.4, teeId: 'dorada' },
]

export function fixtureScores(par: number[]): number[][] {
  return [
    par.map((p, h) => (h < 10 ? p + 1 : p)),
    par.map((p) => p + 2),
    par.map((p, h) => (h === 5 ? p - 1 : p)),
    par.map(() => 6),
  ]
}

export function fixtureRound(length: RoundLength = '18', filled = true): Round {
  const course = courses[0]
  const layout = findLayout(course, 'main')
  const round = createRound({
    id: 'fixture',
    now: new Date(2026, 11, 1, 10, 0).getTime(),
    course,
    layout,
    length,
    players: FIXTURE_PLAYERS.map((p) => {
      const tee = findTee(layout, p.teeId)
      return { ...p, hcp: courseHandicap(p.index, tee.slope, tee.rating, sum(teePar(layout, tee))) }
    }),
    defaultName: (n) => `Jugador ${n}`,
  })
  if (!filled) return round
  const scores = fixtureScores(layout.par)
  const inPlay = length === '18' ? () => true : length === 'front' ? (h: number) => h < 9 : (h: number) => h >= 9
  return { ...round, scores: scores.map((row) => row.map((s, h) => (inPlay(h) ? s : null))) }
}
