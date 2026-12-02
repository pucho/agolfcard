import { describe, expect, it } from 'vitest'
import { courseHandicap, netScore, playingHandicap, strokesPerHole } from './handicap'

// Club de Golf del Uruguay (Punta Carretas), from PLAN.md.
const CGU_SI = [15, 1, 7, 11, 5, 9, 13, 17, 3, 2, 10, 12, 14, 6, 18, 16, 4, 8]

describe('courseHandicap', () => {
  it('applies index × slope ÷ 113 + (rating − par)', () => {
    // 12.3 × 137 ÷ 113 + (73.8 − 73) = 14.91 + 0.8 = 15.71
    expect(courseHandicap(12.3, 137, 73.8, 73)).toBe(16)
    // 12.3 × 122 ÷ 113 + (68.7 − 71) = 13.28 − 2.3 = 10.98
    expect(courseHandicap(12.3, 122, 68.7, 71)).toBe(11)
  })

  it('rounds a half upwards', () => {
    // 11.3 × 113 ÷ 113 + (72.2 − 72) = 11.5
    expect(courseHandicap(11.3, 113, 72.2, 72)).toBe(12)
  })

  it('handles scratch and plus indexes', () => {
    expect(courseHandicap(0, 113, 72, 72)).toBe(0)
    expect(courseHandicap(-2, 113, 72, 72)).toBe(-2)
  })

  it('is empty when the index, slope or rating is missing', () => {
    expect(courseHandicap(null, 137, 73.8, 73)).toBeNull()
    expect(courseHandicap(12.3, null, 73.8, 73)).toBeNull()
    expect(courseHandicap(12.3, 137, null, 73)).toBeNull()
  })
})

describe('strokesPerHole over 18 holes', () => {
  it('gives a 31 at Punta Carretas two strokes on stroke indexes 1 to 13 and one on the rest', () => {
    const strokes = strokesPerHole(31, CGU_SI)
    CGU_SI.forEach((si, i) => {
      expect(strokes[i], `stroke index ${si}`).toBe(si <= 13 ? 2 : 1)
    })
    expect(strokes.reduce((a, b) => a + b, 0)).toBe(31)
  })

  it('gives one stroke on the hardest holes only for a handicap under 18', () => {
    const strokes = strokesPerHole(5, CGU_SI)
    CGU_SI.forEach((si, i) => expect(strokes[i]).toBe(si <= 5 ? 1 : 0))
  })

  it('gives exactly one a hole on 18 and two a hole on 36', () => {
    expect(strokesPerHole(18, CGU_SI)).toEqual(CGU_SI.map(() => 1))
    expect(strokesPerHole(36, CGU_SI)).toEqual(CGU_SI.map(() => 2))
  })

  it('gives nothing for scratch or a missing handicap', () => {
    expect(strokesPerHole(0, CGU_SI)).toEqual(CGU_SI.map(() => 0))
    expect(strokesPerHole(null, CGU_SI)).toEqual(CGU_SI.map(() => 0))
  })

  it('takes strokes back from a plus handicap, easiest holes first', () => {
    const strokes = strokesPerHole(-2, CGU_SI)
    CGU_SI.forEach((si, i) => expect(strokes[i]).toBe(si >= 17 ? -1 : 0))
  })
})

describe('nine-hole rounds', () => {
  it('halves the course handicap, rounding a half upwards', () => {
    expect(playingHandicap(31, 9, 18)).toBe(16)
    expect(playingHandicap(30, 9, 18)).toBe(15)
    expect(playingHandicap(31, 18, 18)).toBe(31)
    expect(playingHandicap(null, 9, 18)).toBeNull()
  })

  it('ranks strokes by stroke index within the nine', () => {
    const front = CGU_SI.slice(0, 9) // 15,1,7,11,5,9,13,17,3
    // 16 over nine holes: one each, plus one more on the seven hardest.
    // The two easiest of this nine are stroke indexes 15 and 17.
    const strokes = strokesPerHole(16, front)
    front.forEach((si, i) => expect(strokes[i], `stroke index ${si}`).toBe(si >= 15 ? 1 : 2))
    expect(strokes.reduce((a, b) => a + b, 0)).toBe(16)
  })

  it('works on the back nine, whose indexes are a different set', () => {
    const back = CGU_SI.slice(9) // 2,10,12,14,6,18,16,4,8
    // 3 over nine: the three hardest are stroke indexes 2, 4 and 6.
    const strokes = strokesPerHole(3, back)
    back.forEach((si, i) => expect(strokes[i]).toBe(si <= 6 ? 1 : 0))
  })
})

describe('netScore', () => {
  it('subtracts strokes received', () => {
    expect(netScore(6, 2)).toBe(4)
    expect(netScore(4, 0)).toBe(4)
    expect(netScore(4, -1)).toBe(5)
  })
})
