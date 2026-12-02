import { readFileSync } from 'node:fs'
import { validateCourses } from '../src/lib/validate-courses'

const path = process.argv[2] ?? new URL('../data/courses.json', import.meta.url).pathname

let data: unknown
try {
  data = JSON.parse(readFileSync(path, 'utf8'))
} catch (error) {
  console.error(`Could not read ${path}: ${(error as Error).message}`)
  process.exit(1)
}

const errors = validateCourses(data)
if (errors.length > 0) {
  console.error(`${path}: ${errors.length} problem${errors.length === 1 ? '' : 's'}`)
  for (const e of errors) console.error(`  - ${e}`)
  process.exit(1)
}

const courses = (data as { courses: { name: string; verified: boolean; layouts: { tees: unknown[] }[] }[] }).courses
console.log(`${path}: OK`)
for (const c of courses) {
  const tees = c.layouts.reduce((n, l) => n + l.tees.length, 0)
  console.log(`  ${c.name}: ${c.layouts.length} layout, ${tees} tees, ${c.verified ? 'verified' : 'not yet verified against the printed card'}`)
}
