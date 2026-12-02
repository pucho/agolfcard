import { type Course, type Layout, findCourse, findLayout, findTee, sum, teePar } from './courses'
import { courseHandicap } from './handicap'
import { isTeamBall, teamHandicap } from '../games/foursomes'
import { PAIRINGS, defaultGame } from '../games/index'
import type { GameDef } from '../games/types'
import {
  DEFAULT_WOLF_POINTS,
  type GameConfig,
  type GameFormat,
  MAX_NAME,
  MAX_PLAYERS,
  type PlayerSetup,
  type Round,
  type WolfPoints,
  parseHcp,
  parseIndex,
} from './round'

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

/** The game as chosen on the setup screen. Numbers are held as typed. */
export interface DraftGame {
  net: boolean
  allowance: string
  format: GameFormat
  /** Which of the three pairings of four players. */
  pairing: number
  wolfPoints: Record<keyof WolfPoints, string>
}

export function initialDraftGame(): DraftGame {
  const w = DEFAULT_WOLF_POINTS
  return {
    net: true,
    allowance: '100',
    format: 'match',
    pairing: 0,
    wolfPoints: { pair: String(w.pair), others: String(w.others), lone: String(w.lone), loneLoss: String(w.loneLoss) },
  }
}

function whole(text: string, fallback: number, max: number): number {
  const value = Number(text.trim().replace(',', '.'))
  return text.trim() !== '' && Number.isFinite(value) ? Math.max(0, Math.min(max, Math.round(value))) : fallback
}

/** The game to store with the round. Anything left empty falls back to the game's default. */
export function toGameConfig(def: GameDef, draft: DraftGame, people: number): GameConfig {
  const base = defaultGame(def, people, def.formats ? draft.format : 'match')
  const w = DEFAULT_WOLF_POINTS
  return {
    ...base,
    net: draft.net,
    allowance: whole(draft.allowance, base.allowance, 100),
    teams: def.teams(people) ? (PAIRINGS[draft.pairing] ?? PAIRINGS[0]) : null,
    wolfPoints: {
      pair: whole(draft.wolfPoints.pair, w.pair, 99),
      others: whole(draft.wolfPoints.others, w.others, 99),
      lone: whole(draft.wolfPoints.lone, w.lone, 99),
      loneLoss: whole(draft.wolfPoints.loneLoss, w.loneLoss, 99),
    },
  }
}

/**
 * What the round is created with. Most games keep one counter per player.
 * Foursomes and greensomes play one ball per team, so the four people become
 * two "players", one per team: the pair's names, their team handicap and the
 * tee of the first of the pair.
 */
export function roundInput(
  def: GameDef | undefined,
  draft: DraftGame,
  players: PlayerSetup[],
  defaultName: (n: number) => string,
): { players: PlayerSetup[]; game: GameConfig | null } {
  if (!def) return { players, game: null }
  const game = toGameConfig(def, draft, players.length)
  if (!isTeamBall(def.id) || !game.teams) return { players, game }
  const names = players.map((p, i) => p.name.trim() || defaultName(i + 1))
  const short = Math.floor((MAX_NAME - 1) / 2)
  const teams = game.teams.map(([a, b]) => ({
    name: `${names[a].slice(0, short)}/${names[b].slice(0, short)}`,
    index: null,
    hcp: teamHandicap(def.id, players[a].hcp, players[b].hcp),
    teeId: players[a].teeId,
  }))
  return {
    players: teams,
    game: { ...game, teams: [[0], [1]], members: [game.teams[0].map((p) => names[p]), game.teams[1].map((p) => names[p])] },
  }
}
