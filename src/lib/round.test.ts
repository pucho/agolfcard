import { describe, expect, it } from 'vitest'
import { fixtureRound } from './fixtures'
import {
  editPlayer,
  holesForLength,
  isComplete,
  keepLatest,
  normalizeRound,
  normalizeStored,
  parseHcp,
  parseIndex,
  roundHoles,
  tapRound,
  tapScore,
} from './round'

describe('tapScore', () => {
  it('sets par on the first tap, whichever button', () => {
    expect(tapScore(null, 1, 4)).toBe(4)
    expect(tapScore(null, -1, 5)).toBe(5)
  })

  it('moves one stroke at a time', () => {
    expect(tapScore(4, 1, 4)).toBe(5)
    expect(tapScore(4, -1, 4)).toBe(3)
  })

  it('clears the hole below one and stops at 15', () => {
    expect(tapScore(1, -1, 4)).toBeNull()
    expect(tapScore(15, 1, 4)).toBe(15)
  })
})

describe('tapRound', () => {
  it('uses the par of the player’s own tee and leaves the original untouched', () => {
    const round = fixtureRound('18', false)
    round.players[1].tee.par[11] = 6
    const next = tapRound(round, 1, 11, 1, 99)
    expect(next.scores[1][11]).toBe(6)
    expect(next.updatedAt).toBe(99)
    expect(round.scores[1][11]).toBeNull()
    expect(tapRound(round, 0, 11, 1, 99).scores[0][11]).toBe(5)
  })

  it('ignores a hole that is not in play', () => {
    const round = fixtureRound('front', false)
    expect(tapRound(round, 0, 12, 1, 99)).toBe(round)
  })
})

describe('holes in play', () => {
  it('covers 18, the front nine or the back nine', () => {
    expect(holesForLength(18, '18')).toHaveLength(18)
    expect(holesForLength(18, 'front')).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
    expect(holesForLength(18, 'back')).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17])
    expect(holesForLength(9, 'back')).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
  })

  it('knows when a round is complete', () => {
    expect(isComplete(fixtureRound())).toBe(true)
    expect(isComplete(fixtureRound('back'))).toBe(true)
    expect(isComplete(fixtureRound('18', false))).toBe(false)
    const round = fixtureRound()
    round.scores[3][17] = null
    expect(isComplete(round)).toBe(false)
    expect(roundHoles(round)).toHaveLength(18)
  })
})

describe('typed-in handicaps', () => {
  it('reads an index with a comma or a point, to one decimal', () => {
    expect(parseIndex('12,3')).toBe(12.3)
    expect(parseIndex('12.34')).toBe(12.3)
    expect(parseIndex(' 7 ')).toBe(7)
    expect(parseIndex('')).toBeNull()
    expect(parseIndex('abc')).toBeNull()
  })

  it('reads a plus handicap and keeps values in range', () => {
    expect(parseIndex('+2,1')).toBe(-2.1)
    expect(parseIndex('80')).toBe(54)
    expect(parseHcp('16')).toBe(16)
    expect(parseHcp('15,6')).toBe(16)
    expect(parseHcp('+1')).toBe(-1)
    expect(parseHcp('99')).toBe(60)
    expect(parseHcp('')).toBeNull()
  })
})

describe('reading stored rounds', () => {
  it('returns a saved round unchanged after a trip through JSON', () => {
    const round = fixtureRound()
    expect(normalizeRound(JSON.parse(JSON.stringify(round)))).toEqual(round)
  })

  it('reads the stored file, newest round first', () => {
    const older = { ...fixtureRound(), id: 'a', createdAt: 1 }
    const newer = { ...fixtureRound(), id: 'b', createdAt: 2 }
    const stored = JSON.parse(JSON.stringify({ version: 1, rounds: [older, newer, older] }))
    expect(normalizeStored(stored).map((r) => r.id)).toEqual(['b', 'a'])
  })

  it('drops what it cannot trust and repairs what it can', () => {
    expect(normalizeStored(null)).toEqual([])
    expect(normalizeStored({ version: 2, rounds: [fixtureRound()] })).toEqual([])
    expect(normalizeStored({ version: 1, rounds: ['x', {}, { id: 'a' }] })).toEqual([])

    const broken = JSON.parse(JSON.stringify(fixtureRound()))
    broken.players[0].tee.par.pop()
    expect(normalizeRound(broken)).toBeNull()

    const odd = JSON.parse(JSON.stringify(fixtureRound()))
    odd.scores[0][0] = 99
    odd.scores[1] = 'nope'
    odd.players[2].hcp = 'seven'
    const fixed = normalizeRound(odd)!
    expect(fixed.scores[0][0]).toBeNull()
    expect(fixed.scores[0][1]).toBe(5)
    expect(fixed.scores[1]).toEqual(new Array(18).fill(null))
    expect(fixed.players[2].hcp).toBeNull()
  })
})

describe('editPlayer', () => {
  it('corrects a name, index or handicap and leaves the scores and the tee alone', () => {
    const round = fixtureRound()
    const next = editPlayer(round, 1, { hcp: 20, index: 22.5 }, 77)
    expect(next.players[1]).toMatchObject({ name: 'Ana', index: 22.5, hcp: 20 })
    expect(next.players[1].tee).toEqual(round.players[1].tee)
    expect(next.scores).toEqual(round.scores)
    expect(next.updatedAt).toBe(77)
    expect(round.players[1].hcp).toBe(17)
    expect(editPlayer(round, 9, { hcp: 1 }, 77)).toBe(round)
  })
})

describe('flushing old rounds', () => {
  it('keeps only the most recent round, whatever the order', () => {
    const a = { ...fixtureRound(), id: 'a', createdAt: 1 }
    const b = { ...fixtureRound(), id: 'b', createdAt: 3 }
    const c = { ...fixtureRound(), id: 'c', createdAt: 2 }
    expect(keepLatest([a, b, c]).map((r) => r.id)).toEqual(['b'])
    expect(keepLatest([b])).toEqual([b])
    expect(keepLatest([])).toEqual([])
  })
})
