import { type Course, type Layout, findTee, teePar, teeStrokeIndex } from './courses'

export type RoundLength = '18' | 'front' | 'back'

export const MAX_PLAYERS = 4
export const MAX_SCORE = 15
export const MAX_NAME = 14

/**
 * The tee as it was when the round started. A round carries its own copy of
 * the card, so a later correction to courses.json cannot rewrite a round that
 * was already played, and a saved round still opens if a tee is renamed.
 */
export interface TeeSnapshot {
  id: string
  name: string
  par: number[]
  strokeIndex: number[]
  yards: number[]
  rating: number | null
  slope: number | null
}

export interface RoundPlayer {
  name: string
  index: number | null
  /** Course handicap over the full layout. Halved for a nine-hole round. */
  hcp: number | null
  tee: TeeSnapshot
}

export interface Round {
  id: string
  courseId: string
  courseName: string
  /** Short title for the scoring header. */
  courseTitle: string
  layoutId: string
  layoutName: string
  length: RoundLength
  players: RoundPlayer[]
  /** scores[player][hole], hole counted from 0 over the full layout. */
  scores: (number | null)[][]
  createdAt: number
  updatedAt: number
}

export interface PlayerSetup {
  name: string
  index: number | null
  hcp: number | null
  teeId: string
}

/** Hole positions (from 0) in play for a round length on a layout. */
export function holesForLength(holeCount: number, length: RoundLength): number[] {
  const all = Array.from({ length: holeCount }, (_, i) => i)
  if (holeCount <= 9 || length === '18') return all
  return length === 'front' ? all.slice(0, 9) : all.slice(9)
}

export function layoutHoleCount(round: Round): number {
  return round.players[0].tee.par.length
}

export function roundHoles(round: Round): number[] {
  return holesForLength(layoutHoleCount(round), round.length)
}

/**
 * One tap on a counter. The first tap sets par. Minus below one stroke clears
 * the hole. Plus stops at 15.
 */
export function tapScore(current: number | null, delta: 1 | -1, par: number): number | null {
  if (current == null) return par
  if (current + delta < 1) return null
  return Math.min(MAX_SCORE, current + delta)
}

export function tapRound(round: Round, player: number, hole: number, delta: 1 | -1, now: number): Round {
  const p = round.players[player]
  if (!p || !roundHoles(round).includes(hole)) return round
  const scores = round.scores.map((row) => row.slice())
  scores[player][hole] = tapScore(scores[player][hole], delta, p.tee.par[hole])
  return { ...round, scores, updatedAt: now }
}

/**
 * A correction made while the round is being scored. The tee cannot change:
 * it carries the par and stroke indexes the scores were entered against.
 */
export function editPlayer(
  round: Round,
  player: number,
  change: Partial<Pick<RoundPlayer, 'name' | 'index' | 'hcp'>>,
  now: number,
): Round {
  if (!round.players[player]) return round
  const players = round.players.map((p, i) => (i === player ? { ...p, ...change } : p))
  return { ...round, players, updatedAt: now }
}

export function createRound(args: {
  id: string
  now: number
  course: Course
  layout: Layout
  length: RoundLength
  players: PlayerSetup[]
  defaultName: (n: number) => string
}): Round {
  const { course, layout } = args
  const holeCount = layout.par.length
  const players = args.players.slice(0, MAX_PLAYERS).map((p, i) => {
    const tee = findTee(layout, p.teeId)
    return {
      name: p.name.trim().slice(0, MAX_NAME) || args.defaultName(i + 1),
      index: p.index,
      hcp: p.hcp,
      tee: {
        id: tee.id,
        name: tee.name,
        par: teePar(layout, tee).slice(),
        strokeIndex: teeStrokeIndex(layout, tee).slice(),
        yards: tee.yards.slice(),
        rating: tee.rating,
        slope: tee.slope,
      },
    }
  })
  return {
    id: args.id,
    courseId: course.id,
    courseName: course.name,
    courseTitle: course.shortName ?? course.name,
    layoutId: layout.id,
    layoutName: layout.name,
    length: holeCount <= 9 ? '18' : args.length,
    players,
    scores: players.map(() => new Array<number | null>(holeCount).fill(null)),
    createdAt: args.now,
    updatedAt: args.now,
  }
}

/** True once every player has a score on every hole in play. */
export function isComplete(round: Round): boolean {
  const holes = roundHoles(round)
  return round.scores.every((row) => holes.every((h) => row[h] != null))
}

export function hasScores(round: Round): boolean {
  return round.scores.some((row) => row.some((s) => s != null))
}

export function newId(now: number): string {
  return now.toString(36) + '-' + Math.random().toString(36).slice(2, 8)
}

/* ---- typed-in numbers ---- */

function parseNumber(text: string): number | null {
  const cleaned = text.trim().replace(',', '.')
  if (cleaned === '') return null
  // "+2" is how a plus handicap is written; it is stored as -2.
  const value = cleaned.startsWith('+') ? -Number(cleaned.slice(1)) : Number(cleaned)
  return Number.isFinite(value) ? value : null
}

/** Handicap index: one decimal, from +10 (stored as -10) to 54. */
export function parseIndex(text: string): number | null {
  const v = parseNumber(text)
  if (v == null) return null
  return Math.max(-10, Math.min(54, Math.round(v * 10) / 10))
}

/** Course handicap: a whole number from +10 (stored as -10) to 60. */
export function parseHcp(text: string): number | null {
  const v = parseNumber(text)
  if (v == null) return null
  const rounded = Math.max(-10, Math.min(60, Math.round(v)))
  return rounded === 0 ? 0 : rounded
}

/* ---- reading stored data ---- */

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null
}

function numbers(v: unknown, length: number): number[] | null {
  if (!Array.isArray(v) || v.length !== length) return null
  return v.every((n) => typeof n === 'number' && Number.isFinite(n)) ? (v as number[]).slice() : null
}

function normalizeTee(raw: unknown, holeCount: number | null): TeeSnapshot | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || typeof raw.name !== 'string') return null
  const count = holeCount ?? (Array.isArray(raw.par) ? raw.par.length : 0)
  if (count !== 9 && count !== 18) return null
  const par = numbers(raw.par, count)
  const strokeIndex = numbers(raw.strokeIndex, count)
  const yards = numbers(raw.yards, count)
  if (!par || !strokeIndex || !yards) return null
  return { id: raw.id, name: raw.name, par, strokeIndex, yards, rating: num(raw.rating), slope: num(raw.slope) }
}

/** Returns a clean round, or null when the stored value cannot be trusted. */
export function normalizeRound(raw: unknown): Round | null {
  if (!isObject(raw)) return null
  if (typeof raw.id !== 'string' || raw.id === '') return null
  if (typeof raw.courseId !== 'string' || typeof raw.courseName !== 'string') return null
  if (raw.length !== '18' && raw.length !== 'front' && raw.length !== 'back') return null
  if (!Array.isArray(raw.players) || raw.players.length < 1 || raw.players.length > MAX_PLAYERS) return null

  let holeCount: number | null = null
  const players: RoundPlayer[] = []
  for (const p of raw.players) {
    if (!isObject(p)) return null
    const tee = normalizeTee(p.tee, holeCount)
    if (!tee) return null
    holeCount = tee.par.length
    players.push({
      name: typeof p.name === 'string' && p.name.trim() ? p.name.slice(0, MAX_NAME) : '?',
      index: num(p.index),
      hcp: num(p.hcp),
      tee,
    })
  }
  const count = holeCount as number

  const storedScores = Array.isArray(raw.scores) ? raw.scores : []
  const scores = players.map((_, i) => {
    const row: unknown[] = Array.isArray(storedScores[i]) ? storedScores[i] : []
    return Array.from({ length: count }, (_, h) => {
      const s = row[h]
      return typeof s === 'number' && Number.isInteger(s) && s >= 1 && s <= MAX_SCORE ? s : null
    })
  })

  const createdAt = num(raw.createdAt) ?? 0
  return {
    id: raw.id,
    courseId: raw.courseId,
    courseName: raw.courseName,
    courseTitle: typeof raw.courseTitle === 'string' && raw.courseTitle ? raw.courseTitle : raw.courseName,
    layoutId: typeof raw.layoutId === 'string' ? raw.layoutId : '',
    layoutName: typeof raw.layoutName === 'string' ? raw.layoutName : '',
    length: raw.length,
    players,
    scores,
    createdAt,
    updatedAt: num(raw.updatedAt) ?? createdAt,
  }
}

export const STORAGE_VERSION = 1

/** Reads what was stored under the app's key. Unreadable rounds are dropped. */
export function normalizeStored(raw: unknown): Round[] {
  if (!isObject(raw) || raw.version !== STORAGE_VERSION || !Array.isArray(raw.rounds)) return []
  const seen = new Set<string>()
  const rounds: Round[] = []
  for (const item of raw.rounds) {
    const round = normalizeRound(item)
    if (round && !seen.has(round.id)) {
      seen.add(round.id)
      rounds.push(round)
    }
  }
  return rounds.sort((a, b) => b.createdAt - a.createdAt)
}
