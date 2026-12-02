import { describe, expect, it } from 'vitest'
import { courses, findLayout } from './courses'
import { fixtureRound } from './fixtures'
import { autoHcp, initialDraft, lastTeeFor, toPlayerSetup } from './setup'

const cgu = findLayout(courses[0], 'main')
const tahona = findLayout(courses[1], 'main')

describe('setup draft', () => {
  it('starts with the first course and one empty player', () => {
    const draft = initialDraft([], courses)
    expect(draft.courseId).toBe('club-de-golf-del-uruguay')
    expect(draft.players).toEqual([{ key: 0, name: '', index: '', teeId: 'azul', hcp: null }])
  })

  it('preselects the last course and the last group', () => {
    const last = { ...fixtureRound(), courseId: 'la-tahona' }
    last.players.forEach((p) => (p.tee.id = 'red'))
    const draft = initialDraft([last, fixtureRound()], courses)
    expect(draft.courseId).toBe('la-tahona')
    expect(draft.players.map((p) => [p.name, p.index, p.teeId])).toEqual([
      ['Fran', '12.3', 'red'],
      ['Ana', '20', 'red'],
      ['Beto', '0', 'red'],
      ['Caro', '31.4', 'red'],
    ])
  })

  it('remembers the tee a player last used on a course', () => {
    const rounds = [fixtureRound()]
    expect(lastTeeFor(rounds, 'club-de-golf-del-uruguay', cgu, ' ana ')).toBe('roja')
    expect(lastTeeFor(rounds, 'club-de-golf-del-uruguay', cgu, 'Nadie')).toBeNull()
    expect(lastTeeFor(rounds, 'la-tahona', tahona, 'Ana')).toBeNull()
  })
})

describe('course handicap on the setup screen', () => {
  const player = { key: 0, name: 'Fran', index: '12,3', teeId: 'azul', hcp: null }

  it('fills in from the index and the tee', () => {
    expect(autoHcp(player, cgu)).toBe(16)
    // 12.3 × 123 ÷ 113 + (68.4 − 73) = 8.79
    expect(autoHcp({ ...player, teeId: 'roja' }, cgu)).toBe(9)
    expect(autoHcp({ ...player, teeId: 'blue' }, tahona)).toBe(11)
    expect(autoHcp({ ...player, index: '' }, cgu)).toBeNull()
  })

  it('is empty when the tee has no rating or slope', () => {
    const layout = JSON.parse(JSON.stringify(cgu))
    layout.tees[0].rating = null
    layout.tees[0].slope = null
    expect(autoHcp(player, layout)).toBeNull()
    expect(toPlayerSetup(player, layout).hcp).toBeNull()
    expect(toPlayerSetup({ ...player, hcp: '15' }, layout).hcp).toBe(15)
  })

  it('lets a typed handicap win, and falls back when the field is left empty', () => {
    expect(toPlayerSetup({ ...player, hcp: '14' }, cgu)).toEqual({ name: 'Fran', index: 12.3, hcp: 14, teeId: 'azul' })
    expect(toPlayerSetup({ ...player, hcp: '' }, cgu).hcp).toBe(16)
    expect(toPlayerSetup(player, cgu).hcp).toBe(16)
  })
})
