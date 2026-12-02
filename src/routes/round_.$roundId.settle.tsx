import { Link, createFileRoute } from '@tanstack/react-router'
import { TopBar, box, button, h1, h2, hint, wrap } from '../components/ui'
import { gameTitle, resultLines } from '../games/format'
import { scoreGame, settlePoints } from '../games/index'
import { isComplete } from '../lib/round'
import { useStore } from '../lib/store'
import { t } from '../strings'

export const Route = createFileRoute('/round_/$roundId/settle')({ component: Settle })

/** Points won and the difference between each pair of players. Points only, no money. */
function Settle() {
  const { roundId } = Route.useParams()
  const round = useStore((s) => s.rounds.find((r) => r.id === roundId))
  const result = round ? scoreGame(round) : null
  const points = round && result ? settlePoints(round, result) : null
  const pairs: { a: number; b: number }[] = []
  if (round && points) {
    for (let a = 0; a < points.length; a++) for (let b = a + 1; b < points.length; b++) pairs.push({ a, b })
  }
  return (
    <>
      <TopBar>
        <h1 className={h1}>{t.settle}</h1>
      </TopBar>
      <main className={`${wrap} flex flex-col gap-2.5 pt-3 pb-10`}>
        {!round && <p className="font-semibold">{t.roundNotFound}</p>}
        {round && !result && <p className="font-semibold">{t.settleNoGame}</p>}
        {round && result && (
          <>
            <section className={box}>
              <h2 className={h2}>{gameTitle(round, t)}</h2>
              {round.game && <p className={hint}>{t.gameAbout[round.game.id]}</p>}
              {!isComplete(round) && <p className={hint}>{t.settleLive}</p>}
              {result.kind !== 'points' && (
                <ul className="font-bold">
                  {resultLines(round, result, t).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
              {result.kind === 'points' && result.carried > 0 && <p className="font-bold">{t.carried(result.carried)}</p>}
            </section>
            {points && (
              <section className={box}>
                <h2 className={h2}>{t.settlePoints}</h2>
                <ul>
                  {round.players.map((player, p) => (
                    <li key={p} className="flex items-baseline justify-between gap-2 border-b-2 border-ink py-1 last:border-b-0">
                      <span className="truncate font-bold">{player.name}</span>
                      <b className="font-display text-[38px] leading-none font-bold tabular-nums">{points[p]}</b>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {points && pairs.length > 0 && (
              <section className={box}>
                <h2 className={h2}>{t.settlePairs}</h2>
                <ul className="font-bold">
                  {pairs.map(({ a, b }) => {
                    const diff = points[a] - points[b]
                    const [winner, loser] = diff >= 0 ? [a, b] : [b, a]
                    return (
                      <li key={`${a}-${b}`} className="py-0.5">
                        {diff === 0
                          ? t.settleLevel(round.players[a].name, round.players[b].name)
                          : t.settlePair(round.players[winner].name, Math.abs(diff), round.players[loser].name)}
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}
          </>
        )}
        {round ? (
          <Link to="/round/$roundId" params={{ roundId: round.id }} className={button.primary}>
            {t.backToRound}
          </Link>
        ) : (
          <Link to="/" className={button.primary}>
            {t.home}
          </Link>
        )}
      </main>
    </>
  )
}
