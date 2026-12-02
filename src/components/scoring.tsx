import type { ReactNode } from 'react'
import type { Round } from '../lib/round'
import { type NineTotal, type PlayerTotal, rel, scoreMark } from '../lib/totals'
import { formatHandicap, t } from '../strings'

const DASH = '–'
const BLANK = ' '

/* ---- player tile ---- */

/** Name, total in large numerals, then one short line each. The leader is inverted. */
export function PlayerTile(props: {
  name: string
  index: number | null
  total: PlayerTotal
  lead: boolean
  /** Three or four tiles across: shorter lines. */
  compact: boolean
  /** The player's points in the game, when it has them. */
  extra?: string
  /** Total putts, when the round counts them. */
  putts?: number | null
}) {
  const { total, compact } = props
  const played = total.thru > 0
  const line = `truncate font-semibold tabular-nums ${compact ? 'text-[13px]' : 'text-[14px]'}`
  const nines = total.nines.map((n) => (n.thru > 0 ? String(n.strokes) : DASH))
  const hcp = total.playingHcp != null ? t.hcpShort(formatHandicap(total.playingHcp)) : ''
  const index = !compact && props.index != null ? t.indexShort(formatHandicap(props.index)) : ''
  return (
    <div
      className={
        'flex min-w-0 flex-col rounded-[10px] border-2 border-ink py-1.5 ' +
        (compact ? 'px-1.5 ' : 'px-2 ') +
        (props.lead ? 'bg-ink text-paper' : 'bg-paper text-ink')
      }
    >
      <span className={`truncate font-bold ${compact ? 'text-[14px]' : 'text-[15px]'}`}>{props.name}</span>
      <b className="font-display text-[38px] leading-none font-bold tabular-nums">{played ? total.strokes : DASH}</b>
      <span className={line}>{played ? t.thru(rel(total.strokes - total.par), total.thru) : t.noHoles}</span>
      {props.extra != null && <span className={`${line} font-bold`}>{props.extra}</span>}
      {total.nines.length > 1 && (
        <span className={line}>
          {!played ? BLANK : compact ? `${nines[0]} · ${nines[1]}` : t.outIn(nines[0], nines[1])}
        </span>
      )}
      <span className={line}>{total.netToPar != null ? t.net(rel(total.netToPar)) : BLANK}</span>
      <span className={line}>{[hcp, index].filter(Boolean).join(' · ') || BLANK}</span>
      {props.putts != null && <span className={line}>{t.puttsShort(props.putts)}</span>}
    </div>
  )
}

/* ---- game strip ---- */

/** The game and where it stands, under the player tiles. */
export function GameStrip(props: { title: string; lines: string[] }) {
  return (
    <div className="rounded-lg border-2 border-ink px-2 py-1 text-[14px] leading-snug font-bold">
      <div className="font-display text-[16px] leading-tight tracking-[0.04em] uppercase">{props.title}</div>
      {props.lines.map((line, i) => (
        <div key={i}>{line}</div>
      ))}
    </div>
  )
}

/* ---- hole-jump row ---- */

/** A scrolling row of 36 px circles. Holes with a score are filled black. */
export function HoleJump(props: { holes: number[]; done: (hole: number) => boolean; onJump: (hole: number) => void }) {
  return (
    <div
      aria-label={t.jump}
      className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {props.holes.map((h) => (
        <button
          key={h}
          type="button"
          aria-label={t.goToHole(h + 1)}
          onClick={() => props.onJump(h)}
          className={
            'h-9 w-9 flex-none rounded-full border-2 border-ink font-display text-[18px] leading-none font-bold ' +
            (props.done(h) ? 'bg-ink text-paper' : 'bg-paper text-ink')
          }
        >
          {h + 1}
        </button>
      ))}
    </div>
  )
}

/* ---- hole row ---- */

/**
 * A 48 px column for the hole, then one equal column per player. Four
 * counters do not fit on one row of a phone, so four players wrap two by two
 * until the page is wide enough.
 */
const GRID: Record<number, string> = {
  1: 'grid-cols-[48px_minmax(0,1fr)]',
  2: 'grid-cols-[48px_repeat(2,minmax(0,1fr))]',
  3: 'grid-cols-[48px_repeat(3,minmax(0,1fr))]',
  4: 'grid-cols-[48px_repeat(2,minmax(0,1fr))] min-[540px]:grid-cols-[48px_repeat(4,minmax(0,1fr))]',
}
const HOLE_CELL: Record<number, string> = { 4: 'row-span-2 min-[540px]:row-span-1' }

const rowBase = 'grid items-center gap-2 rounded-xl border-2 border-ink p-2.5'

const MARK = {
  none: 'border-[3px] border-transparent',
  under: 'rounded-full border-[3px] border-under text-under',
  bogey: 'border-[3px] border-over text-over',
  double: 'border-[6px] border-double border-over text-over',
}

function Counter(props: {
  hole: number
  name: string
  par: number
  /** Shown when this player's tee has a different par from the hole row. */
  showPar: boolean
  strokes: number
  score: number | null
  onTap: (delta: 1 | -1) => void
  /** Putts on this hole; undefined when the round is not counting them. */
  putts?: number | null
  onPutt?: (delta: 1 | -1) => void
}) {
  const { strokes } = props
  const mark = scoreMark(props.score, props.par) ?? 'none'
  const pm = 'h-[46px] rounded-lg border-2 border-ink text-[28px] leading-none font-bold'
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="flex min-w-0 items-center justify-center gap-1 text-[14px] font-bold whitespace-nowrap">
        <span className="truncate">{props.name}</span>
        {props.showPar && <span className="flex-none">{t.ownPar(props.par)}</span>}
        {strokes !== 0 && (
          <span
            className="flex-none tracking-[1px]"
            role="img"
            aria-label={strokes > 0 ? t.strokesReceived(strokes) : t.strokesGiven(-strokes)}
          >
            {strokes > 0 ? '•'.repeat(strokes) : '+'.repeat(-strokes)}
          </span>
        )}
      </span>
      {/* Fixed height: the double square is 6 px taller and would push the buttons out of line. */}
      <output className="flex h-[48px] items-center justify-center font-display text-[38px] font-bold tabular-nums">
        <span className={`inline-block min-w-[42px] px-1 text-center leading-[36px] ${MARK[mark]}`}>{props.score ?? DASH}</span>
      </output>
      <div className="grid grid-cols-2 gap-1">
        <button type="button" aria-label={t.minus(props.hole, props.name)} onClick={() => props.onTap(-1)} className={`${pm} bg-paper text-ink`}>
          −
        </button>
        <button type="button" aria-label={t.plus(props.hole, props.name)} onClick={() => props.onTap(1)} className={`${pm} bg-ink text-paper`}>
          +
        </button>
      </div>
      {props.putts !== undefined && (
        <>
          <span className="text-center text-[14px] font-bold tabular-nums">
            {t.putts} {props.putts ?? DASH}
          </span>
          <div className="grid grid-cols-2 gap-1">
            <button type="button" aria-label={t.puttsMinus(props.hole, props.name)} onClick={() => props.onPutt?.(-1)} className={`${pm} bg-paper text-ink`}>
              −
            </button>
            <button type="button" aria-label={t.puttsPlus(props.hole, props.name)} onClick={() => props.onPutt?.(1)} className={`${pm} bg-paper text-ink`}>
              +
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/** One hole: number, par, stroke index and yardage for the first player's tee, then a counter per player. */
export function HoleRow(props: {
  round: Round
  hole: number
  /** strokes[player][hole] */
  strokes: number[][]
  onTap: (player: number, delta: 1 | -1) => void
  onPutt: (player: number, delta: 1 | -1) => void
  /** Something the game needs on this hole, across the full width. */
  footer?: ReactNode
}) {
  const { round, hole } = props
  const first = round.players[0].tee
  const count = round.players.length
  const small = 'block text-[13px] leading-[1.3] font-bold whitespace-nowrap'
  return (
    <section
      id={`h${hole + 1}`}
      className={`${rowBase} scroll-mt-[calc(var(--header-h)+10px)] ${GRID[count]}`}
    >
      <div className={`text-center ${HOLE_CELL[count] ?? ''}`}>
        <b className="block font-display text-[42px] leading-[0.95] font-bold">{hole + 1}</b>
        <span className={small}>{t.parOf(first.par[hole])}</span>
        <span className={small}>{t.strokeIndex(first.strokeIndex[hole])}</span>
        <span className={small}>{t.yards(first.yards[hole])}</span>
      </div>
      {round.players.map((player, p) => (
        <Counter
          key={p}
          hole={hole + 1}
          name={player.name}
          par={player.tee.par[hole]}
          showPar={player.tee.par[hole] !== first.par[hole]}
          strokes={props.strokes[p][hole]}
          score={round.scores[p][hole]}
          onTap={(delta) => props.onTap(p, delta)}
          putts={round.putts ? round.putts[p][hole] : undefined}
          onPutt={(delta) => props.onPutt(p, delta)}
        />
      ))}
      {props.footer && <div className="col-span-full">{props.footer}</div>}
    </section>
  )
}

/* ---- nine-hole row ---- */

/** Same grid as a hole row, inverted: each player's nine-hole total and score to par. */
export function NineRow(props: { round: Round; nines: NineTotal[]; /** Holes in this nine. */ holes: number }) {
  const count = props.round.players.length
  const key = props.nines[0].key
  const small = 'max-w-full truncate text-[14px] font-bold'
  return (
    <section className={`${rowBase} bg-ink text-paper ${GRID[count]}`}>
      <div className={`text-center ${HOLE_CELL[count] ?? ''}`}>
        <b className="block font-display text-[24px] leading-[1.1] font-bold uppercase">{key === 'out' ? t.out : t.in}</b>
        <span className="block text-[13px] font-bold whitespace-nowrap">{t.parOf(props.nines[0].ninePar)}</span>
      </div>
      {props.round.players.map((player, p) => {
        const nine = props.nines[p]
        return (
          <div key={p} className="flex min-w-0 flex-col items-center">
            <span className={small}>
              {player.name}
              {nine.ninePar !== props.nines[0].ninePar ? ` ${t.ownPar(nine.ninePar)}` : ''}
            </span>
            <b className="font-display text-[38px] leading-[1.05] font-bold tabular-nums">
              {nine.thru > 0 ? nine.strokes : DASH}
            </b>
            <span className={`${small} tabular-nums`}>
              {nine.thru === 0
                ? BLANK
                : nine.thru < props.holes
                  ? t.thru(rel(nine.strokes - nine.par), nine.thru)
                  : rel(nine.strokes - nine.par)}
            </span>
          </div>
        )
      })}
    </section>
  )
}
