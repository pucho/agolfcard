import { type Course, type Layout, findCourse, findLayout, findTee, sum, teePar } from './courses'
import { courseHandicap } from './handicap'
import { MAX_PLAYERS, type PlayerSetup, type Round, parseHcp, parseIndex } from './round'

/** A player as typed on the setup screen, before the round starts. */
export interface DraftPlayer {
  key: number
  name: string
  index: string
  teeId: string
  /** null: follow the calculated course handicap. A string: typed by hand. */
  hcp: string | null
}

/** The tee this player last used on this course, by name. */
export function lastTeeFor(rounds: Round[], courseId: string, layout: Layout, name: string): string | null {
  const wanted = name.trim().toLowerCase()
  if (!wanted) return null
  for (const round of rounds) {
    if (round.courseId !== courseId || round.layoutId !== layout.id) continue
    const player = round.players.find((p) => p.name.trim().toLowerCase() === wanted)
    if (player && layout.tees.some((tee) => tee.id === player.tee.id)) return player.tee.id
  }
  return null
}

/** The setup screen opens with the last course and the last group. */
export function initialDraft(
  rounds: Round[],
  courses: Course[],
): { courseId: string; layoutId: string; players: DraftPlayer[] } {
  const latest = rounds[0]
  const course = findCourse(latest?.courseId) ?? courses[0]
  const layout = findLayout(course, latest?.layoutId)
  const names = latest ? latest.players.slice(0, MAX_PLAYERS) : []
  const players: DraftPlayer[] = names.map((p, i) => ({
    key: i,
    name: p.name,
    index: p.index == null ? '' : String(p.index),
    teeId: findTee(layout, p.tee.id).id,
    hcp: null,
  }))
  if (players.length === 0) players.push({ key: 0, name: '', index: '', teeId: layout.tees[0].id, hcp: null })
  return { courseId: course.id, layoutId: layout.id, players }
}

/** Course handicap from the typed index and the chosen tee; null when it cannot be worked out. */
export function autoHcp(player: DraftPlayer, layout: Layout): number | null {
  const tee = findTee(layout, player.teeId)
  return courseHandicap(parseIndex(player.index), tee.slope, tee.rating, sum(teePar(layout, tee)))
}

export function toPlayerSetup(player: DraftPlayer, layout: Layout): PlayerSetup {
  return {
    name: player.name,
    index: parseIndex(player.index),
    hcp: player.hcp != null && parseHcp(player.hcp) != null ? parseHcp(player.hcp) : autoHcp(player, layout),
    teeId: findTee(layout, player.teeId).id,
  }
}
