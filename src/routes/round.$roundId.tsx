import { Link, createFileRoute } from '@tanstack/react-router'
import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { GameStrip, HoleJump, HoleRow, NineRow, PlayerTile } from '../components/scoring'
import { gameTitle, resultLines } from '../games/format'
import { scoreGame, strokesInGame } from '../games/index'
import { wolfOn } from '../games/wolf'
import { SaveStatus, Segmented, TextField, TopBar, box, button, h1, h2, hint, wrap } from '../components/ui'
import { sum } from '../lib/courses'
import { courseHandicap } from '../lib/handicap'
import { MAX_NAME, type Round, layoutHoleCount, parseHcp, parseIndex, roundHoles } from '../lib/round'
import { useStore } from '../lib/store'
import { summary } from '../lib/summary'
import { scoreDifferential } from '../lib/differential'
import { leaderFlags, nineSegments, playerStrokes, puttsTotal, roundTotals } from '../lib/totals'
import { formatDecimal, formatHandicap, t } from '../strings'

export const Route = createFileRoute('/round/$roundId')({ component: RoundScreen })

function RoundScreen() {
  const { roundId } = Route.useParams()
  const round = useStore((s) => s.rounds.find((r) => r.id === roundId))
  if (!round) {
    return (
      <>
        <TopBar>
          <h1 className={h1}>{t.appTitle}</h1>
        </TopBar>
        <main className={`${wrap} flex flex-col gap-2.5 pt-3 pb-10`}>
          <p className="font-semibold">{t.roundNotFound}</p>
          <Link to="/" className={button.primary}>
            {t.home}
          </Link>
        </main>
      </>
    )
  }
  return <Scoring round={round} />
}

function Scoring({ round }: { round: Round }) {
  const tap = useStore((s) => s.tap)
  const tapPutts = useStore((s) => s.tapPutts)
  const setWolf = useStore((s) => s.setWolf)
  const header = useRef<HTMLElement>(null)

  // The sticky header changes height with the number of players. Hole rows
  // read it so a jump lands just below the header.
  useLayoutEffect(() => {
    const el = header.current
    if (!el) return
    const publish = () => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`)
    publish()
    const observer = new ResizeObserver(publish)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const holes = roundHoles(round)
  const totals = roundTotals(round)
  const lead = leaderFlags(totals)
  // With a net game the dots show that game's strokes; otherwise each player's own.
  const strokes =
    (round.game?.net ? strokesInGame(round) : null) ?? round.players.map((_, p) => playerStrokes(round, p))
  const result = scoreGame(round)
  const extra = (p: number) =>
    result?.kind !== 'points' ? undefined : result.unit === 'skins' ? t.skinsWon(result.points[p]) : t.points(result.points[p])
  const stripLines = !result
    ? []
    : result.kind === 'points'
      ? result.carried > 0
        ? [t.carried(result.carried)]
        : []
      : resultLines(round, result, t)
  const segments = nineSegments(round)
  const count = round.players.length

  return (
    <>
      <TopBar sticky headerRef={header}>
        <div className="flex items-center gap-2">
          <h1 className={h1}>{round.courseTitle}</h1>
          <SaveStatus />
        </div>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
          {round.players.map((player, p) => (
            <PlayerTile key={p} name={player.name} index={player.index} total={totals[p]} lead={lead[p]} compact={count >= 3} extra={extra(p)} putts={puttsTotal(round, p)} />
          ))}
        </div>
        {result && <GameStrip title={gameTitle(round, t)} lines={stripLines} />}
        <HoleJump
          holes={holes}
          done={(h) => round.scores.some((row) => row[h] != null)}
          onJump={(h) => document.getElementById(`h${h + 1}`)?.scrollIntoView({ block: 'start' })}
        />
      </TopBar>

      <main className={`${wrap} flex flex-col gap-2.5 pt-3 pb-10`}>
        {segments.map((segment, s) => (
          <Fragment key={segment.key}>
            {segments.length > 1 && (
              <div className="mt-1.5 -mb-0.5 font-display text-[16px] font-bold tracking-[0.06em] uppercase">
                {segment.key === 'out' ? t.frontNine : t.backNine}
              </div>
            )}
            {segment.holes.map((h) => (
              <HoleRow
                key={h}
                round={round}
                hole={h}
                strokes={strokes}
                onTap={(p, delta) => tap(round.id, p, h, delta)}
                onPutt={(p, delta) => tapPutts(round.id, p, h, delta)}
                footer={
                  round.game?.id === 'wolf' && (
                    <WolfChoice
                      round={round}
                      hole={h}
                      wolf={wolfOn(holes.indexOf(h), count)}
                      onChoose={(choice) => setWolf(round.id, h, choice)}
                    />
                  )
                }
              />
            ))}
            <NineRow round={round} nines={totals.map((total) => total.nines[s])} holes={segment.holes.length} />
          </Fragment>
        ))}

        <PlayersBox round={round} />
        <AfterRound round={round} />
      </main>
    </>
  )
}

/** The one extra tap Wolf needs per hole: the wolf's partner, or alone. */
function WolfChoice(props: {
  round: Round
  hole: number
  wolf: number
  onChoose: (choice: number | 'lone') => void
}) {
  const { round, wolf } = props
  const choice = round.wolf[props.hole]
  return (
    <div className="flex flex-col gap-1 border-t-2 border-ink pt-2">
      <span className="text-[14px] font-bold">{t.wolfOf(round.players[wolf].name)}</span>
      <Segmented
        label={t.wolfChoice(props.hole + 1)}
        value={choice == null ? '' : String(choice)}
        onChange={(value) => props.onChoose(value === 'lone' ? 'lone' : Number(value))}
        options={[
          ...round.players.flatMap((player, p) => (p === wolf ? [] : [{ value: String(p), label: player.name }])),
          { value: 'lone', label: t.wolfLone },
        ]}
      />
    </div>
  )
}

/** Names, indexes and course handicaps, editable while the round is scored. */
function PlayersBox({ round }: { round: Round }) {
  const nine = roundHoles(round).length < layoutHoleCount(round)
  const members = round.game?.members
  return (
    <section className={box}>
      <h2 className={h2}>{t.players}</h2>
      {round.players.map((_, p) => (
        <PlayerEditor key={p} round={round} player={p} />
      ))}
      {members && (
        <p className={hint}>
          {members.map((team) => t.teamOf(team.join(' + '))).join('. ')}. {t.teamHint}
        </p>
      )}
      <p className={hint}>
        {t.editHint}
        {nine ? ` ${t.nineHint}` : ''}
      </p>
    </section>
  )
}

function PlayerEditor({ round, player }: { round: Round; player: number }) {
  const edit = useStore((s) => s.editPlayer)
  const stored = round.players[player]
  // The fields hold what was typed, so "12," can be on its way to "12,3".
  const [name, setName] = useState(stored.name)
  const [index, setIndex] = useState(stored.index == null ? '' : formatHandicap(stored.index))
  const [hcp, setHcp] = useState(stored.hcp == null ? '' : formatHandicap(stored.hcp))
  const tee = stored.tee
  return (
    <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] items-end gap-2">
      <TextField
        label={`${t.player(player + 1)} · ${tee.name}`}
        value={name}
        maxLength={MAX_NAME}
        onChange={(value) => {
          setName(value)
          edit(round.id, player, { name: value.trim() ? value.slice(0, MAX_NAME) : t.player(player + 1) })
        }}
      />
      {/* A team has a handicap but no index of its own. */}
      {round.game?.members ? <span /> : <TextField
        label={t.index}
        value={index}
        inputMode="decimal"
        maxLength={5}
        onChange={(value) => {
          setIndex(value)
          const parsed = parseIndex(value)
          const auto = courseHandicap(parsed, tee.slope, tee.rating, sum(tee.par))
          if (auto == null) {
            edit(round.id, player, { index: parsed })
          } else {
            setHcp(formatHandicap(auto))
            edit(round.id, player, { index: parsed, hcp: auto })
          }
        }}
      />}
      <TextField
        label={t.hcp}
        value={hcp}
        inputMode="numeric"
        maxLength={3}
        onChange={(value) => {
          setHcp(value)
          edit(round.id, player, { hcp: parseHcp(value) })
        }}
      />
    </div>
  )
}

function AfterRound({ round }: { round: Round }) {
  const text = summary(round, t)
  const area = useRef<HTMLTextAreaElement>(null)
  const [label, setLabel] = useState(t.copy)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const copy = () => {
    const done = (ok: boolean) => {
      setLabel(ok ? t.copied : t.copyFallback)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setLabel(t.copy), 2500)
    }
    // Without clipboard access, select the text so it can be copied by hand.
    const fallback = () => {
      area.current?.focus()
      area.current?.select()
      done(false)
    }
    try {
      navigator.clipboard.writeText(text).then(() => done(true), fallback)
    } catch {
      fallback()
    }
  }

  return (
    <section className={box}>
      <h2 className={h2}>{t.afterRound}</h2>
      <button type="button" className={button.primary} onClick={copy}>
        {label}
      </button>
      <textarea
        ref={area}
        readOnly
        value={text}
        aria-label={t.summaryLabel}
        className="min-h-[170px] w-full resize-y rounded-[10px] border-2 border-ink bg-paper p-2.5 font-mono text-[14px] whitespace-pre text-ink"
      />
      <Differentials round={round} />
      {round.game && (
        <Link to="/round/$roundId/settle" params={{ roundId: round.id }} className={button.secondary}>
          {t.settle}
        </Link>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Link to="/" className={button.secondary}>
          {t.newRound}
        </Link>
        <Link to="/rounds" className={button.secondary}>
          {t.savedRounds}
        </Link>
      </div>
    </section>
  )
}

/** The handicap preview: each player's estimated score differential, once they have all 18 holes. */
function Differentials({ round }: { round: Round }) {
  const rows = round.players
    .map((player, p) => ({ name: player.name, value: scoreDifferential(round, p) }))
    .filter((row) => row.value != null)
  if (rows.length === 0) return null
  return (
    <div className="rounded-[10px] border-2 border-ink p-2.5">
      <h3 className="text-[13px] font-bold uppercase">{t.differential}</h3>
      <ul className="grid grid-cols-2 gap-x-3 font-semibold">
        {rows.map((row) => (
          <li key={row.name} className="flex min-w-0 items-baseline gap-1.5">
            <span className="truncate">{row.name}</span>
            <span className="flex-none font-bold tabular-nums">{formatDecimal(row.value as number)}</span>
          </li>
        ))}
      </ul>
      <p className={hint}>{t.differentialHint}</p>
    </div>
  )
}
