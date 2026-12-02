# Where the course numbers came from

Every number in `courses.json` is copied from PLAN.md, which took it from the
source below. Nothing was filled in from memory or from another website.

A course is `verified` only after Francisco checks it against the club's
printed or official card. Neither course has had that check yet.

## Club de Golf del Uruguay (Punta Carretas)

- Source: [TheGrint scorecard](https://thegrint.com/golf-courses/rest-of-world/uruguay/club-de-golf-del-uruguay/club-de-golf-del-uruguay), read on 1 December 2026. Approved by Francisco.
- Taken from it: pars, stroke indexes, yardages, rating and slope for the four men's tees.
- Tee names: TheGrint lists Blue, White, Gold and Red. The file uses the club's names: Azul, Blanca, Dorada and Roja.
- Cross-checks in PLAN.md: the yardages match the club's own page, and the Azul yardages match round data in Arccos.
- Totals: par 73. Yards 6,680 (Azul), 6,362 (Blanca), 6,083 (Dorada), 5,613 (Roja).
- Verified against the printed card: **no**.

## La Tahona Golf Club

- Source: [TheGrint scorecard](https://thegrint.com/golf-courses/rest-of-world/uruguay/la-tahona-golf-club/la-tahona-golf-club), read on 1 December 2026. Approved by Francisco.
- Taken from it: pars, stroke indexes, yardages, rating and slope for the black, blue and red men's tees.
- Cross-checks in PLAN.md: the blue and red ratings match Francisco's federation handicap record. Golfcore agrees on the pars, the stroke indexes, the black tee and all three ratings. Golfcore's yardages conflict with themselves and were not used.
- Totals: par 71. Yards 6,502 (black), 5,959 (blue), 5,474 (red).
- Verified against the printed card: **no**.

Still open for La Tahona:

- The black tee's rating (71.2) and slope (126) need a check against the club's card.
- Whether a third nine is in play. If it is, it needs its own card and its own `layouts` entries.
- Women play hole 12 as a par 5. No women's tees are in the file yet.

## Not from a scorecard

These are labels, not card numbers, and were not in TheGrint's data. Francisco should confirm them.

- La Tahona's tee names are shown in Spanish as Negra, Azul and Roja. TheGrint lists Black, Blue and Red. The club may use other names.
- La Tahona's `city` (Ciudad de la Costa) and `department` (Canelones). The app does not display them.
- `shortName` is the title shown in the scoring header: "Punta Carretas" and "La Tahona".
