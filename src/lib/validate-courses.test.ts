import { describe, expect, it } from 'vitest'
import data from '../../data/courses.json'
import { courses, sum } from './courses'
import { validateCourses } from './validate-courses'

function copy(): any {
  return JSON.parse(JSON.stringify(data))
}

describe('validateCourses', () => {
  it('passes the shipped file', () => {
    expect(validateCourses(data)).toEqual([])
  })

  it('rejects a duplicated stroke index', () => {
    const bad = copy()
    // Hole 1 becomes stroke index 1, which hole 2 already has; 15 goes missing.
    bad.courses[0].layouts[0].strokeIndex[0] = 1
    const errors = validateCourses(bad)
    expect(errors).toContain('club-de-golf-del-uruguay / main: stroke index 1 appears more than once')
    expect(errors).toContain('club-de-golf-del-uruguay / main: stroke index 15 is missing')
  })

  it('rejects an array of the wrong length', () => {
    const bad = copy()
    bad.courses[1].layouts[0].par.pop()
    expect(validateCourses(bad).join('\n')).toMatch(/par has 17 values/)
    const short = copy()
    short.courses[1].layouts[0].tees[0].yards.pop()
    expect(validateCourses(short).join('\n')).toMatch(/yards has 17 values, expected 18/)
  })

  it('rejects a par outside 3 to 6', () => {
    const bad = copy()
    bad.courses[0].layouts[0].par[4] = 7
    expect(validateCourses(bad)).toContain(
      'club-de-golf-del-uruguay / main: par 7 on hole 5 is outside 3 to 6',
    )
  })

  it('accepts a null rating and slope, but not a missing or impossible one', () => {
    const unknown = copy()
    unknown.courses[0].layouts[0].tees[0].rating = null
    unknown.courses[0].layouts[0].tees[0].slope = null
    expect(validateCourses(unknown)).toEqual([])
    const bad = copy()
    delete bad.courses[0].layouts[0].tees[0].rating
    bad.courses[0].layouts[0].tees[1].slope = 200
    expect(validateCourses(bad)).toHaveLength(2)
  })

  it('checks a tee that carries its own par and stroke index', () => {
    const bad = copy()
    bad.courses[1].layouts[0].tees[2].par = [4, 5, 3]
    expect(validateCourses(bad).join('\n')).toMatch(/own par\): par has 3 values/)
  })

  it('accepts a nine-hole layout with stroke indexes 1 to 9', () => {
    const nine = copy()
    const layout = nine.courses[0].layouts[0]
    layout.par = layout.par.slice(0, 9)
    layout.strokeIndex = [8, 1, 4, 6, 3, 5, 7, 9, 2]
    for (const tee of layout.tees) tee.yards = tee.yards.slice(0, 9)
    expect(validateCourses(nine)).toEqual([])
  })
})

// The totals PLAN.md states for each card. A typo in a single hole shows here.
describe('shipped course data', () => {
  const expected: Record<string, { par: number; yards: Record<string, number> }> = {
    'club-de-golf-del-uruguay': { par: 73, yards: { azul: 6680, blanca: 6362, dorada: 6083, roja: 5613 } },
    'la-tahona': { par: 71, yards: { black: 6502, blue: 5959, red: 5474 } },
  }

  it('holds exactly the two courses of version 1', () => {
    expect(courses.map((c) => c.id)).toEqual(Object.keys(expected))
  })

  for (const [id, want] of Object.entries(expected)) {
    it(`${id} adds up to the par and yardages on its card`, () => {
      const layout = courses.find((c) => c.id === id)!.layouts[0]
      expect(sum(layout.par)).toBe(want.par)
      expect(Object.fromEntries(layout.tees.map((t) => [t.id, sum(t.yards)]))).toEqual(want.yards)
    })
  }

  it('offers no tee without a rating and slope', () => {
    for (const course of courses)
      for (const layout of course.layouts)
        for (const tee of layout.tees) {
          expect(tee.rating, `${course.id} ${tee.id}`).not.toBeNull()
          expect(tee.slope, `${course.id} ${tee.id}`).not.toBeNull()
        }
  })
})
