/**
 * Checks the shape and the internal consistency of data/courses.json.
 * It cannot tell whether a number is right, only whether it is possible.
 * Returns a list of problems; an empty list means the file passes.
 */

type Json = Record<string, unknown>

function isObject(v: unknown): v is Json {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function isText(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0
}

function isIntArray(v: unknown): v is number[] {
  return Array.isArray(v) && v.every((n) => Number.isInteger(n))
}

function checkPar(par: unknown, where: string, errors: string[]): number | null {
  if (!isIntArray(par)) {
    errors.push(`${where}: par must be a list of whole numbers`)
    return null
  }
  if (par.length !== 9 && par.length !== 18) {
    errors.push(`${where}: par has ${par.length} values, expected 9 or 18`)
    return null
  }
  par.forEach((p, i) => {
    if (p < 3 || p > 6) errors.push(`${where}: par ${p} on hole ${i + 1} is outside 3 to 6`)
  })
  return par.length
}

function checkStrokeIndex(si: unknown, holes: number | null, where: string, errors: string[]) {
  if (!isIntArray(si)) {
    errors.push(`${where}: stroke index must be a list of whole numbers`)
    return
  }
  if (si.length !== 9 && si.length !== 18) {
    errors.push(`${where}: stroke index has ${si.length} values, expected 9 or 18`)
    return
  }
  if (holes != null && si.length !== holes) {
    errors.push(`${where}: stroke index has ${si.length} values but par has ${holes}`)
  }
  const seen = new Set<number>()
  for (const v of si) {
    if (seen.has(v)) errors.push(`${where}: stroke index ${v} appears more than once`)
    seen.add(v)
  }
  for (let v = 1; v <= si.length; v++) {
    if (!seen.has(v)) errors.push(`${where}: stroke index ${v} is missing`)
  }
}

function checkUnique(ids: unknown[], where: string, errors: string[]) {
  const seen = new Set<unknown>()
  for (const id of ids) {
    if (seen.has(id)) errors.push(`${where}: id "${String(id)}" is used more than once`)
    seen.add(id)
  }
}

export function validateCourses(data: unknown): string[] {
  const errors: string[] = []
  if (!isObject(data) || !Array.isArray(data.courses)) {
    return ['file must be an object with a "courses" list']
  }
  if (data.courses.length === 0) errors.push('no courses in the file')
  checkUnique(
    data.courses.map((c) => (isObject(c) ? c.id : undefined)),
    'courses',
    errors,
  )

  data.courses.forEach((course, ci) => {
    if (!isObject(course)) {
      errors.push(`course ${ci + 1}: must be an object`)
      return
    }
    const cw = isText(course.id) ? course.id : `course ${ci + 1}`
    for (const key of ['id', 'name', 'city', 'department', 'source'] as const) {
      if (!isText(course[key])) errors.push(`${cw}: "${key}" is missing`)
    }
    if (typeof course.asOf !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(course.asOf)) {
      errors.push(`${cw}: "asOf" must be a date written as YYYY-MM-DD`)
    }
    if (typeof course.verified !== 'boolean') errors.push(`${cw}: "verified" must be true or false`)
    if (!Array.isArray(course.layouts) || course.layouts.length === 0) {
      errors.push(`${cw}: needs at least one layout`)
      return
    }
    checkUnique(
      course.layouts.map((l) => (isObject(l) ? l.id : undefined)),
      `${cw} layouts`,
      errors,
    )

    course.layouts.forEach((layout, li) => {
      if (!isObject(layout)) {
        errors.push(`${cw}: layout ${li + 1} must be an object`)
        return
      }
      const lw = `${cw} / ${isText(layout.id) ? layout.id : `layout ${li + 1}`}`
      if (!isText(layout.id)) errors.push(`${lw}: "id" is missing`)
      if (!isText(layout.name)) errors.push(`${lw}: "name" is missing`)
      const holes = checkPar(layout.par, lw, errors)
      checkStrokeIndex(layout.strokeIndex, holes, lw, errors)
      if (layout.strokeIndexWomen !== undefined) {
        checkStrokeIndex(layout.strokeIndexWomen, holes, `${lw} (women)`, errors)
      }
      if (!Array.isArray(layout.tees) || layout.tees.length === 0) {
        errors.push(`${lw}: needs at least one tee`)
        return
      }
      checkUnique(
        layout.tees.map((t) => (isObject(t) ? t.id : undefined)),
        `${lw} tees`,
        errors,
      )

      layout.tees.forEach((tee, ti) => {
        if (!isObject(tee)) {
          errors.push(`${lw}: tee ${ti + 1} must be an object`)
          return
        }
        const tw = `${lw} / ${isText(tee.id) ? tee.id : `tee ${ti + 1}`}`
        if (!isText(tee.id)) errors.push(`${tw}: "id" is missing`)
        if (!isText(tee.name)) errors.push(`${tw}: "name" is missing`)
        if (!isIntArray(tee.yards)) {
          errors.push(`${tw}: yards must be a list of whole numbers`)
        } else {
          if (holes != null && tee.yards.length !== holes) {
            errors.push(`${tw}: yards has ${tee.yards.length} values, expected ${holes}`)
          }
          tee.yards.forEach((y, i) => {
            if (y < 50 || y > 700) errors.push(`${tw}: ${y} yards on hole ${i + 1} is not believable`)
          })
        }
        if (tee.par !== undefined) {
          const teeHoles = checkPar(tee.par, `${tw} (own par)`, errors)
          if (teeHoles != null && holes != null && teeHoles !== holes) {
            errors.push(`${tw}: own par has ${teeHoles} values, expected ${holes}`)
          }
        }
        if (tee.strokeIndex !== undefined) {
          checkStrokeIndex(tee.strokeIndex, holes, `${tw} (own stroke index)`, errors)
        }
        // rating and slope must be present, and null when not yet known.
        if (tee.rating !== null && (typeof tee.rating !== 'number' || tee.rating < 25 || tee.rating > 85)) {
          errors.push(`${tw}: rating must be null or a number between 25 and 85`)
        }
        if (tee.slope !== null && (!Number.isInteger(tee.slope) || (tee.slope as number) < 55 || (tee.slope as number) > 155)) {
          errors.push(`${tw}: slope must be null or a whole number between 55 and 155`)
        }
      })
    })
  })
  return errors
}
