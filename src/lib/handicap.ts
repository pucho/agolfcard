/**
 * Handicap maths. Pure functions, no course lookups: callers pass the numbers.
 */

/**
 * Course handicap = round( Index × Slope ÷ 113 + (Course Rating − Par) ).
 * Returns null when the index, slope or rating is missing, so the caller
 * leaves the field empty for the player to type in.
 */
export function courseHandicap(
  index: number | null,
  slope: number | null,
  rating: number | null,
  par: number,
): number | null {
  if (index == null || slope == null || rating == null) return null
  // Math.round rounds .5 upwards, as the World Handicap System does.
  const value = Math.round((index * slope) / 113 + (rating - par))
  return value === 0 ? 0 : value // no negative zero
}

/**
 * The handicap a player actually plays off for this round. A nine-hole round
 * on an 18-hole layout uses half the 18-hole course handicap, rounded. This
 * is an approximation: proper nine-hole ratings are not available.
 */
export function playingHandicap(
  courseHcp: number | null,
  holesPlayed: number,
  layoutHoles: number,
): number | null {
  if (courseHcp == null) return null
  if (holesPlayed < layoutHoles) {
    const half = Math.round(courseHcp / 2)
    return half === 0 ? 0 : half
  }
  return courseHcp
}

/**
 * Strokes received on each hole played.
 *
 * `strokeIndexes` holds the stroke index of each hole in play, in playing
 * order. Holes are ranked by stroke index within that set, so a full 18 uses
 * the indexes as printed and a nine uses their order within the nine.
 *
 * A handicap H over n holes gives H ÷ n rounded down on every hole, plus one
 * more on the holes ranked at or below the remainder. A plus handicap (H
 * below zero) gives strokes back, starting from the easiest hole.
 */
export function strokesPerHole(hcp: number | null, strokeIndexes: number[]): number[] {
  const n = strokeIndexes.length
  if (hcp == null || n === 0) return strokeIndexes.map(() => 0)
  const h = Math.round(hcp)
  const order = strokeIndexes
    .map((si, i) => ({ si, i }))
    .sort((a, b) => a.si - b.si)
  const rank = new Array<number>(n)
  order.forEach((hole, r) => {
    rank[hole.i] = r + 1
  })
  if (h >= 0) {
    const base = Math.floor(h / n)
    const extra = h % n
    return rank.map((r) => base + (r <= extra ? 1 : 0))
  }
  const give = -h
  const base = Math.floor(give / n)
  const extra = give % n
  return rank.map((r) => {
    const strokes = base + (r > n - extra ? 1 : 0)
    return strokes === 0 ? 0 : -strokes
  })
}

/** Net score on a hole: strokes taken minus strokes received. */
export function netScore(gross: number, received: number): number {
  return gross - received
}
