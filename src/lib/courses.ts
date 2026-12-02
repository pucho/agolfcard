import data from '../../data/courses.json'

export interface Tee {
  id: string
  name: string
  yards: number[]
  /** null until it comes from the club's card or an approved source. */
  rating: number | null
  slope: number | null
  /** Only for a tee that plays a hole to a different par than the layout. */
  par?: number[]
  strokeIndex?: number[]
}

export interface Layout {
  id: string
  name: string
  par: number[]
  strokeIndex: number[]
  strokeIndexWomen?: number[]
  tees: Tee[]
}

export interface Course {
  id: string
  name: string
  /** Fits the scoring header on a narrow phone. */
  shortName?: string
  city: string
  department: string
  layouts: Layout[]
  source: string
  asOf: string
  /** true only once checked against the club's printed or official card. */
  verified: boolean
}

export const courses: Course[] = (data as { courses: Course[] }).courses

export function findCourse(id: string | null | undefined): Course | undefined {
  return courses.find((c) => c.id === id)
}

export function findLayout(course: Course, id: string | null | undefined): Layout {
  return course.layouts.find((l) => l.id === id) ?? course.layouts[0]
}

export function findTee(layout: Layout, id: string | null | undefined): Tee {
  return layout.tees.find((t) => t.id === id) ?? layout.tees[0]
}

/** A tee's own par and stroke index win over the layout's. */
export function teePar(layout: Layout, tee: Tee): number[] {
  return tee.par ?? layout.par
}

export function teeStrokeIndex(layout: Layout, tee: Tee): number[] {
  return tee.strokeIndex ?? layout.strokeIndex
}

export function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0)
}
