import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Choices, Segmented, TextField, TopBar, box, button, fieldLabel, h1, h2, hint, wrap } from '../components/ui'
import { PAIRINGS, gamesFor } from '../games/index'
import { courses, findCourse, findLayout, findTee, sum, teePar } from '../lib/courses'
import { type GameId, MAX_NAME, MAX_PLAYERS, type RoundLength, type WolfPoints, createRound, isComplete, newId } from '../lib/round'
import {
  type DraftGame,
  type DraftPlayer,
  autoHcp,
  initialDraft,
  initialDraftGame,
  lastTeeFor,
  roundInput,
  toPlayerSetup,
} from '../lib/setup'
import { useStore } from '../lib/store'
import { formatDate, formatDecimal, formatHandicap, formatThousands, t } from '../strings'

export const Route = createFileRoute('/')({ component: Setup })

function Setup() {
  const rounds = useStore((s) => s.rounds)
  const addRound = useStore((s) => s.addRound)
  const navigate = useNavigate()

  const [initial] = useState(() => initialDraft(rounds, courses))
  const [courseId, setCourseId] = useState(initial.courseId)
  const [layoutId, setLayoutId] = useState(initial.layoutId)
  const [length, setLength] = useState<RoundLength>('18')
  const [players, setPlayers] = useState<DraftPlayer[]>(initial.players)
  const [nextKey, setNextKey] = useState(initial.players.length)

  const [gameId, setGameId] = useState<GameId | 'none'>('none')
  const [game, setGame] = useState<DraftGame>(initialDraftGame)
  const [putts, setPutts] = useState(false)

  const course = findCourse(courseId) ?? courses[0]
  const layout = findLayout(course, layoutId)
  const open = rounds[0] && !isComplete(rounds[0]) ? rounds[0] : null

  // Only the games that fit this group and this round length are offered.
  const fullRound = layout.par.length > 9 && length === '18'
  const available = gamesFor(players.length, fullRound)
  const def = available.find((g) => g.id === gameId)
  const names = players.map((p, i) => p.name.trim() || t.player(i + 1))

  const chooseGame = (id: GameId | 'none') => {
    setGameId(id)
    const next = available.find((g) => g.id === id)
    if (next) setGame((g) => ({ ...g, allowance: String(next.defaultAllowance(next.formats ? g.format : 'match')) }))
  }

  const update = (key: number, change: Partial<DraftPlayer>) =>
    setPlayers((list) => list.map((p) => (p.key === key ? { ...p, ...change } : p)))

  // A new course or layout means new tees, so a hand-typed handicap no longer applies.
  const moveTo = (nextCourseId: string, nextLayoutId?: string) => {
    const nextCourse = findCourse(nextCourseId) ?? courses[0]
    const nextLayout = findLayout(nextCourse, nextLayoutId)
    setCourseId(nextCourse.id)
    setLayoutId(nextLayout.id)
    setPlayers((list) =>
      list.map((p) => ({
        ...p,
        teeId: lastTeeFor(rounds, nextCourse.id, nextLayout, p.name) ?? nextLayout.tees[0].id,
        hcp: null,
      })),
    )
  }

  const addPlayer = () => {
    setPlayers((list) => [
      ...list,
      { key: nextKey, name: '', index: '', teeId: list[list.length - 1]?.teeId ?? layout.tees[0].id, hcp: null },
    ])
    setNextKey((k) => k + 1)
  }

  const start = () => {
    const now = Date.now()
    const round = createRound({
      id: newId(now),
      now,
      course,
      layout,
      length,
      ...roundInput(
        def,
        game,
        players.map((p) => toPlayerSetup(p, layout)),
        t.player,
      ),
      defaultName: t.player,
      putts,
    })
    addRound(round)
    navigate({ to: '/round/$roundId', params: { roundId: round.id } })
  }

  return (
    <>
      <TopBar>
        <h1 className={h1}>{t.appTitle}</h1>
      </TopBar>

      <main className={`${wrap} flex flex-col gap-2.5 pt-3 pb-10`}>
        {open && (
          <Link to="/round/$roundId" params={{ roundId: open.id }} className={button.primary}>
            {t.continueRound}: {open.courseTitle}, {formatDate(open.createdAt)}
          </Link>
        )}

        <section className={box}>
          <h2 className={h2}>{t.newRound}</h2>
          <Segmented
            label={t.course}
            value={course.id}
            onChange={(id) => moveTo(id)}
            options={courses.map((c) => ({ value: c.id, label: c.name }))}
          />
          {course.layouts.length > 1 && (
            <Segmented
              label={t.layout}
              value={layout.id}
              onChange={(id) => moveTo(course.id, id)}
              options={course.layouts.map((l) => ({ value: l.id, label: l.name }))}
            />
          )}
          {layout.par.length > 9 && (
            <Segmented
              label={t.holes}
              value={length}
              onChange={setLength}
              options={(['18', 'front', 'back'] as const).map((value) => ({ value, label: t.length[value] }))}
            />
          )}
          {!course.verified && <p className={hint}>{t.unverified}</p>}
        </section>

        <section className={box}>
          <h2 className={h2}>{t.players}</h2>
          {players.map((player, i) => {
            const tee = findTee(layout, player.teeId)
            const auto = autoHcp(player, layout)
            const name = player.name.trim() || t.player(i + 1)
            return (
              <div key={player.key} className={`flex flex-col gap-2 ${i > 0 ? 'border-t-2 border-ink pt-2.5' : ''}`}>
                <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] items-end gap-2">
                  <TextField
                    label={t.player(i + 1)}
                    value={player.name}
                    maxLength={MAX_NAME}
                    onChange={(value) => update(player.key, { name: value })}
                  />
                  <TextField
                    label={t.index}
                    value={player.index}
                    inputMode="decimal"
                    maxLength={5}
                    onChange={(value) => update(player.key, { index: value })}
                  />
                  <TextField
                    label={t.hcp}
                    value={player.hcp ?? (auto != null ? formatHandicap(auto) : '')}
                    inputMode="numeric"
                    maxLength={3}
                    onChange={(value) => update(player.key, { hcp: value })}
                    // An emptied field goes back to the calculated handicap.
                    onBlur={() => player.hcp?.trim() === '' && update(player.key, { hcp: null })}
                  />
                </div>
                <Segmented
                  label={t.teeOf(name)}
                  value={tee.id}
                  onChange={(teeId) => update(player.key, { teeId, hcp: null })}
                  options={layout.tees.map((option) => ({ value: option.id, label: option.name }))}
                />
                <div className="flex min-h-[44px] items-center justify-between gap-2">
                  <p className={`${hint} tabular-nums`}>
                    {tee.rating == null || tee.slope == null
                      ? t.noRating
                      : t.teeLine(
                          formatThousands(sum(tee.yards)),
                          sum(teePar(layout, tee)),
                          formatDecimal(tee.rating),
                          tee.slope,
                        )}
                  </p>
                  {players.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPlayers((list) => list.filter((p) => p.key !== player.key))}
                      className="min-h-[44px] flex-none rounded-lg border-2 border-over bg-paper px-3 text-[15px] font-bold text-over"
                    >
                      {t.removePlayer}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
          {players.length < MAX_PLAYERS && (
            <button type="button" className={button.secondary} onClick={addPlayer}>
              {t.addPlayer}
            </button>
          )}
          <p className={hint}>
            {t.hcpHint}
            {layout.par.length > 9 && length !== '18' ? ` ${t.nineHint}` : ''}
          </p>
        </section>

        <section className={box}>
          <h2 className={h2}>{t.game}</h2>
          <Choices
            label={t.game}
            value={def ? def.id : 'none'}
            onChange={chooseGame}
            options={[
              { value: 'none' as const, label: t.noGame },
              ...available.map((g) => ({ value: g.id, label: t.gameNames[g.id] })),
            ]}
          />
          {def && <p className={hint}>{t.gameAbout[def.id]}</p>}
          {def?.formats && (
            <Segmented
              label={t.format}
              value={game.format}
              onChange={(format) => setGame((g) => ({ ...g, format, allowance: String(def.defaultAllowance(format)) }))}
              options={(['match', 'total'] as const).map((value) => ({ value, label: t.formats[value] }))}
            />
          )}
          {def?.teams(players.length) && (
            <div className="flex flex-col gap-1">
              <span className={fieldLabel}>{t.teams}</span>
              <Choices
                label={t.teams}
                columns={1}
                value={String(game.pairing)}
                onChange={(value) => setGame((g) => ({ ...g, pairing: Number(value) }))}
                options={PAIRINGS.map(([a, b], i) => ({
                  value: String(i),
                  label: `${a.map((p) => names[p]).join(' + ')} ${t.versus} ${b.map((p) => names[p]).join(' + ')}`,
                }))}
              />
            </div>
          )}
          {def && (
            <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-end gap-2">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className={fieldLabel}>{t.scoring}</span>
                <Segmented
                  label={t.scoring}
                  value={game.net ? 'net' : 'gross'}
                  onChange={(value) => setGame((g) => ({ ...g, net: value === 'net' }))}
                  options={[
                    { value: 'net', label: t.scoringNet },
                    { value: 'gross', label: t.scoringGross },
                  ]}
                />
              </div>
              {game.net && (
                <TextField
                  label={t.allowance}
                  value={game.allowance}
                  inputMode="numeric"
                  maxLength={3}
                  onChange={(allowance) => setGame((g) => ({ ...g, allowance }))}
                />
              )}
            </div>
          )}
          {def?.id === 'wolf' && (
            <div className="flex flex-col gap-1">
              <span className={fieldLabel}>{t.wolfPoints}</span>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(t.wolfPointNames) as (keyof WolfPoints)[]).map((key) => (
                  <TextField
                    key={key}
                    label={t.wolfPointNames[key]}
                    value={game.wolfPoints[key]}
                    inputMode="numeric"
                    maxLength={2}
                    onChange={(value) => setGame((g) => ({ ...g, wolfPoints: { ...g.wolfPoints, [key]: value } }))}
                  />
                ))}
              </div>
            </div>
          )}
          {def?.strokes === 'offLow' && game.net && <p className={hint}>{t.gameHint}</p>}
          <div className="flex flex-col gap-0.5">
            <span className={fieldLabel}>{t.puttsToggle}</span>
            <Segmented
              label={t.puttsToggle}
              value={putts ? 'yes' : 'no'}
              onChange={(value) => setPutts(value === 'yes')}
              options={[
                { value: 'no', label: t.no },
                { value: 'yes', label: t.yes },
              ]}
            />
          </div>
        </section>

        <button type="button" className={button.primary} onClick={start}>
          {t.start}
        </button>

        {rounds.length > 0 ? (
          <Link to="/rounds" className={button.secondary}>
            {t.savedRounds}
          </Link>
        ) : null}
      </main>
    </>
  )
}
