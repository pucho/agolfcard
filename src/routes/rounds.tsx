import { Link, createFileRoute } from '@tanstack/react-router'
import { ConfirmButton, TopBar, box, button, h1, h2, hint, wrap } from '../components/ui'
import { layoutHoleCount } from '../lib/round'
import { useStore } from '../lib/store'
import { rel, roundTotals } from '../lib/totals'
import { formatDate, t } from '../strings'

export const Route = createFileRoute('/rounds')({ component: History })

function History() {
  const rounds = useStore((s) => s.rounds)
  const removeRound = useStore((s) => s.removeRound)
  const removeOlder = useStore((s) => s.removeOlder)
  const removeAll = useStore((s) => s.removeAll)
  return (
    <>
      <TopBar>
        <h1 className={h1}>{t.savedRounds}</h1>
      </TopBar>
      <main className={`${wrap} flex flex-col gap-2.5 pt-3 pb-10`}>
        {rounds.length === 0 && <p className="font-semibold">{t.noRounds}</p>}
        {rounds.map((round) => {
          const totals = roundTotals(round)
          return (
            <section key={round.id} className={box}>
              <div>
                <h2 className={h2}>
                  {formatDate(round.createdAt)} · {round.courseTitle}
                </h2>
                <p className="text-[14px] font-bold">
                  {layoutHoleCount(round) <= 9 ? round.layoutName : t.length[round.length]}
                </p>
              </div>
              <ul className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                {round.players.map((player, p) => (
                  <li key={p} className="flex min-w-0 items-baseline gap-1.5 font-semibold">
                    <span className="truncate">{player.name}</span>
                    <span className="flex-none font-bold tabular-nums">
                      {totals[p].thru > 0
                        ? `${totals[p].strokes} (${t.thru(rel(totals[p].strokes - totals[p].par), totals[p].thru)})`
                        : '–'}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="grid grid-cols-2 gap-2">
                <Link to="/round/$roundId" params={{ roundId: round.id }} className={button.primary}>
                  {t.open}
                </Link>
                <ConfirmButton label={t.remove} confirmLabel={t.confirmRemove} onConfirm={() => removeRound(round.id)} />
              </div>
            </section>
          )
        })}
        <Link to="/" className={button.secondary}>
          {t.newRound}
        </Link>
        {rounds.length > 0 && (
          <section className={box}>
            <h2 className={h2}>{t.cleanUp}</h2>
            <p className={hint}>
              {t.roundCount(rounds.length)} {t.cannotUndo}
            </p>
            {rounds.length > 1 && (
              <>
                <ConfirmButton
                  label={t.removeOlder(rounds.length - 1)}
                  confirmLabel={t.confirmRemove}
                  onConfirm={removeOlder}
                />
                <p className={hint}>{t.removeOlderHint}</p>
              </>
            )}
            <ConfirmButton label={t.removeAll} confirmLabel={t.confirmRemove} onConfirm={removeAll} />
          </section>
        )}
      </main>
    </>
  )
}
