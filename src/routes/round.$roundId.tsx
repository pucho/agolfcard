import { Link, createFileRoute } from '@tanstack/react-router'
import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { HoleJump, HoleRow, NineRow, PlayerTile } from '../components/scoring'
import { SaveStatus, TopBar, box, button, h1, h2, wrap } from '../components/ui'
import { type Round, roundHoles } from '../lib/round'
import { useStore } from '../lib/store'
import { summary } from '../lib/summary'
import { leaderFlags, nineSegments, playerStrokes, roundTotals } from '../lib/totals'
import { t } from '../strings'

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
  const strokes = round.players.map((_, p) => playerStrokes(round, p))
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
            <PlayerTile key={p} name={player.name} index={player.index} total={totals[p]} lead={lead[p]} compact={count >= 3} />
          ))}
        </div>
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
              <HoleRow key={h} round={round} hole={h} strokes={strokes} onTap={(p, delta) => tap(round.id, p, h, delta)} />
            ))}
            <NineRow round={round} nines={totals.map((total) => total.nines[s])} holes={segment.holes.length} />
          </Fragment>
        ))}

        <AfterRound round={round} />
      </main>
    </>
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
