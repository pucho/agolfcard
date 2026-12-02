# Golf Scorecard: Build Plan for Claude Code

1 December 2026 · Francisco Mazzoni

## Goal

Build a phone-first scorecard web page for two courses: Club de Golf del Uruguay (Punta Carretas) and La Tahona. A player picks the course and tees, enters the group, and counts strokes hole by hole with gross and net totals.

It generalises the Punta Carretas page used in the 27–29 November competition, which is hard-coded to one course and three players. Courses are read from a data file, so more can be added later without touching the code. It handles a group of up to four.

The users are club golfers in Uruguay keeping score for their own group, outdoors, on a phone, often in direct sun.

## Scope

Version 1 is a scorecard and nothing else. It should be finished and reliable before anything is added.

In version 1:

- A two-course selector, Club de Golf del Uruguay and La Tahona, with a tee picker
- One to four players, each with a name, handicap index and tee
- Course handicap worked out from the index and the tee's rating and slope
- Stroke counter per hole, with strokes-received dots by stroke index
- Gross and net totals for front nine, back nine and the round
- 18-hole rounds and 9-hole rounds on either nine
- Rounds saved on the phone, with a list of past rounds
- A button that copies the round as plain text
- Works offline once it has been opened

Left out of version 1:

- Other courses in Uruguay. The data file is built so they can be added later
- GPS distances and shot tracking (Arccos and Shot Scope already do this)
- Accounts, logins and live sharing between phones
- Posting scores to the federation's handicap system
- Hole strategies and course notes

Planned for version 2, after version 1 is deployed:

- Games for two, three and four players
- Handicap preview after the round
- Optional putts per hole
- Settle-up screen

## Course data

The page ships with two courses. Both need their numbers checked against the club's own card before they are trusted, because the online sources for them disagree.

All course data lives in one file, `data/courses.json`. Each course follows this shape:

```json
{
  "id": "club-de-golf-del-uruguay",
  "name": "Club de Golf del Uruguay",
  "city": "Montevideo",
  "department": "Montevideo",
  "layouts": [
    {
      "id": "main",
      "name": "18 hoyos",
      "par": [4,4,4,4,5,3,4,4,5,4,3,5,4,5,4,4,3,4],
      "strokeIndex": [15,1,7,11,5,9,13,17,3,2,10,12,14,6,18,16,4,8],
      "tees": [
        {
          "id": "blanca",
          "name": "Blanca",
          "yards": [311,436,401,326,460,175,353,311,499,396,156,506,355,518,294,328,159,378],
          "rating": 72.2,
          "slope": 133
        }
      ]
    }
  ],
  "source": "https://thegrint.com/golf-courses/rest-of-world/uruguay/club-de-golf-del-uruguay/club-de-golf-del-uruguay",
  "asOf": "2026-12-01",
  "verified": false
}
```

A tee may carry its own `par` and `strokeIndex` arrays, which override the layout's. Neither course needs this for the men's tees, but it keeps the file ready for tees that play a hole to a different par.

Rules for the data:

- A course with more than one routing gets one `layouts` entry per 18-hole or 9-hole combination that is actually played.
- `rating` and `slope` stay `null` until they come from the club's own card or the Asociación Uruguaya de Golf. Do not fill them from other sites unless Francisco has approved the source. He has approved TheGrint for the two courses below.
- Every course records its `source` link and `asOf` date. `verified` is `true` only when the numbers were checked against the club's printed or official card.
- Add `strokeIndexWomen` and per-tee women's ratings only where the club publishes them.
- A script validates the file: 9 or 18 values per array, stroke indexes form a complete 1–18 or 1–9 set, pars are 3 to 6.

The two courses, with the data in hand and what is still missing:

| Course | Holes | Data in hand | Still needed |
| --- | --- | --- | --- |
| [Club de Golf del Uruguay](https://cgu.uy/golf/) | 18 | Pars, stroke indexes, yardages, rating and slope for all four men's tees, below | A check against the club's printed card |
| La Tahona Golf Club | 18 on the card used here | Pars, stroke indexes, yardages, rating and slope for the black, blue and red men's tees, below. The blue and red ratings match Francisco's federation handicap record | A check of the black rating against the club's card. Whether a third nine is in play, and its card if so |

Club de Golf del Uruguay men's tees, from [TheGrint's scorecard](https://thegrint.com/golf-courses/rest-of-world/uruguay/club-de-golf-del-uruguay/club-de-golf-del-uruguay) read on 1 December 2026. The yardages match the club's own page, and the Azul yardages match the round data in Arccos. TheGrint names the tees Blue, White, Gold and Red. The club's names are used here. Totals are 6,680, 6,362, 6,083 and 5,613. Par is 73:

```json
{
  "par":         [4,4,4,4,5,3,4,4,5, 4,3,5,4,5,4,4,3,4],
  "strokeIndex": [15,1,7,11,5,9,13,17,3, 2,10,12,14,6,18,16,4,8],
  "azul": {
    "rating": 73.8, "slope": 137,
    "yards": [322,449,412,349,498,188,366,325,518, 413,169,547,381,533,304,338,173,395]
  },
  "blanca": {
    "rating": 72.2, "slope": 133,
    "yards": [311,436,401,326,460,175,353,311,499, 396,156,506,355,518,294,328,159,378]
  },
  "dorada": {
    "rating": 70.7, "slope": 129,
    "yards": [300,398,394,308,449,165,335,302,480, 379,148,489,324,503,285,314,152,358]
  },
  "roja": {
    "rating": 68.4, "slope": 123,
    "yards": [285,385,385,271,396,155,303,295,442, 331,143,454,277,461,242,305,147,336]
  }
}
```

La Tahona men's tees, from [TheGrint's scorecard](https://thegrint.com/golf-courses/rest-of-world/uruguay/la-tahona-golf-club/la-tahona-golf-club) read on 1 December 2026. Yardage totals check against the card: 6,502, 5,959 and 5,474:

```json
{
  "par":         [4,5,3,4,4,4,4,3,5, 4,3,4,4,5,4,3,4,4],
  "strokeIndex": [5,7,15,3,13,9,1,17,11, 6,18,10,14,2,16,12,4,8],
  "black": {
    "rating": 71.2, "slope": 126,
    "yards": [352,484,203,397,388,334,398,221,470, 426,175,455,320,570,310,151,436,412]
  },
  "blue": {
    "rating": 68.7, "slope": 122,
    "yards": [329,453,186,347,351,309,368,203,453, 370,150,413,296,545,283,112,406,385]
  },
  "red": {
    "rating": 66.3, "slope": 116,
    "yards": [316,420,152,299,336,285,338,174,416, 358,140,387,276,517,257,103,361,339]
  }
}
```

All three tees are par 71 and share one set of stroke indexes.

TheGrint is the source Francisco chose to settle this. The [Golfcore scorecard](https://www.golfcore.org/courses/la-tahona/#scorecard) lists each tee twice with conflicting yardages and should not be used. Both sources agree on the pars, the stroke indexes, the black tee and all three ratings. Women play hole 12 as a par 5, which is where Golfcore's par 72 comes from.

More courses can be added later by appending entries to the same file. Two directories to start from: [GolfPass Uruguay](https://www.golfpass.com/travel-advisor/course-directory/8633-uruguay/) and [Leading Courses Uruguay](https://www.leadingcourses.com/region/south-america+uruguay).

## Features

The page has three screens: set up the round, score it, and look back at saved rounds.

Setting up a round:

- Pick one of the two courses with a two-button selector. The last one used is preselected.
- Pick the layout if the course has more than one, and choose 18 holes, front nine or back nine.
- Add one to four players. Each has a name, a handicap index and a tee.
- Names, indexes and course handicaps can be corrected on the scoring screen during the round. The tee cannot.
- The course handicap fills in from the formula below and can be overwritten by hand. When the tee has no rating or slope, the field is empty and must be typed in.

```
Course handicap = round( Index × Slope ÷ 113 + (Course Rating − Par) )
```

Scoring:

- One row per hole: hole number, par, stroke index and the yardage for the first player's tee.
- A minus and a plus button per player. The first tap sets par.
- Dots beside each name show the strokes that player receives on that hole. A player with course handicap H receives H ÷ 18 rounded down on every hole, plus one more on holes whose stroke index is at or below the remainder.
- Scores are marked the scorecard way: a circle for under par, a square for bogey, a double square for double bogey or worse.
- A row after hole 9 and after hole 18 shows each player's nine-hole gross and score to par.
- A fixed strip at the top shows each player's gross, score to par, net to par and holes played. The leader's tile is inverted.
- A row of hole numbers jumps to any hole.

Par, stroke index and score marks follow each player's own tee. The hole row shows the par for the first player's tee. A player whose tee has a different par on that hole sees their own par beside their name.

Saving and history:

- Every tap saves to the phone's local storage straight away.
- A list of past rounds shows date, course and each player's total. A round can be reopened or deleted.
- A button copies the round as plain text: course, tees, each player's totals, then a hole-by-hole table.

## Games (version 2)

A game is a second view of the same scorecard, chosen when the round is set up. The stroke counter does not change. Each game reads the scores and handicaps and shows its own result strip.

| Game | Players | Extra input | Result shown |
| --- | --- | --- | --- |
| Stableford | 1 to 4 | None | Points per player |
| Skins | 2 to 4 | None | Skins won and skins carried |
| Match play | 2 | None | Match status, such as "2 up" or "3 & 2" |
| Nassau | 2, or 2 v 2 | None | Three match statuses: front, back, overall |
| Nines | 3 | None | Points per player |
| Fourball better ball | 4, as 2 v 2 | Teams chosen at setup | Match status or team total |
| Sixes | 4 | None | Points per player |
| Wolf | 4 | One tap per hole for the wolf's choice | Points per player |
| Foursomes and greensomes | 4, as 2 v 2 | One score per team in place of one per player | Match status or team total |

Every game has two settings: net or gross, and the handicap allowance as a percentage. Net is the default.

Scoring rules. Each one becomes a pure function with tests:

- **Stableford.** Points on a hole are 2 plus par minus the net score, never below zero. Net par is 2 points, net bogey 1, net birdie 3.
- **Skins.** The lowest score on a hole wins one skin, plus any carried. If the lowest score is tied, the skin carries to the next hole. Skins still carried after the last hole stay unclaimed.
- **Match play.** The lower handicap plays off zero. The other player receives the difference, given by stroke index. The lower net score wins the hole. Status reads "N up thru X", "all square", "dormie", and a final result such as "3 & 2" once the lead is larger than the holes left.
- **Nassau.** Three match-play matches on holes 1 to 9, 10 to 18 and 1 to 18, with strokes as in match play. No presses in this version.
- **Nines.** Nine points per hole by net score: 5, 3 and 1. Two tied for best take 4 each and the third takes 1. Two tied for worst take 2 each and the best takes 5. All tied take 3 each. Strokes are taken off the lowest handicap.
- **Fourball better ball.** Each team's score on a hole is the lower net score of its two players. Strokes are taken off the lowest of the four handicaps. It is played as match play or as a team total against par.
- **Sixes.** Partners rotate every six holes: A and B against C and D on holes 1 to 6, A and C against B and D on 7 to 12, A and D against B and C on 13 to 18. Each hole is a better-ball contest and each player on the winning side scores one point. It needs a full 18 holes.
- **Wolf.** The wolf rotates by hole in the order the players were entered. The wolf picks a partner or goes alone. Sides are compared by better-ball net score. Default points: wolf and partner win, 2 each. The other pair wins, 3 each. Lone wolf wins, 4. Lone wolf loses, 1 to each of the other three. A halved hole scores nothing.
- **Foursomes and greensomes.** One ball per team, so the scoring row shows one counter per team. Team handicap is half the combined course handicaps for foursomes, and 60% of the lower plus 40% of the higher for greensomes.

Default handicap allowances follow the World Handicap System's recommendations: full difference for match play, 90% for fourball match play and 85% for fourball stroke play. Individual net totals stay at 100%, as on the current page.

Code structure: a `src/games/` folder with one module per game. Each exports its player limits, whether it needs extra input, and a `score(round, options)` function that returns the result. A small registry lists the games so the setup screen can offer only those that fit the number of players.

Three smaller additions ship with the games:

- **Handicap preview.** After an 18-hole round, show the score differential: 113 divided by the slope, times the adjusted gross score minus the course rating. The adjusted score caps each hole at net double bogey, which is par plus 2 plus strokes received. It is shown only when the tee has a confirmed rating and slope, and is labelled an estimate.
- **Putts per hole.** An optional second counter under each score, off by default.
- **Settle-up screen.** At the end of a game, a table of points won and the net difference between each pair of players. Points only, no currency.

## Design

The page must be readable in direct sun at arm's length. The Punta Carretas page was reworked for this during the competition, and these rules carry over unchanged:

- One light theme only: black text on a white background, even when the phone is in dark mode.
- Borders are 2 px solid black. No grey text and no pale fills.
- Score numerals are at least 36 px in a condensed bold face. Hole numbers are larger.
- Every button is at least 44 px tall. Plus buttons are solid black, minus buttons are outlined.
- State is shown by shape and inversion, not by colour alone: inverted tiles for the leader and for the nine-hole rows.
- It works at 360 px wide with four players. If four counters do not fit on one row, the row wraps to two by two.
- No animation, no images, no web fonts that block the first paint.

The new page keeps the current page's look exactly. The spec below is taken from its stylesheet, and `reference/punta-carretas.html` is the working example.

Tokens:

```css
:root {
  --bg: #ffffff;
  --ink: #000000;
  --line: #000000;
  --over: #a30000;   /* bogey or worse, errors, destructive actions */
  --under: #0a3a9b;  /* under par, focus outline */
  --display: "Barlow Condensed", "Arial Narrow", Arial, sans-serif;
  --body: "Barlow", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color-scheme: light;
}
```

Type. Barlow Condensed is used at weights 600 and 700, Barlow at 500, 600 and 700. Both are self-hosted as WOFF2 so they load offline, with `font-display: swap`:

| Element | Face and weight | Size |
| --- | --- | --- |
| Body text | Barlow 500 | 17 px |
| Page title | Barlow Condensed 700, uppercase | 24 px |
| Section heading | Barlow Condensed 700, uppercase | 22 px |
| Hole number | Barlow Condensed 700 | 42 px |
| Score numeral | Barlow Condensed 700, tabular figures | 38 px |
| Player total in the top strip | Barlow Condensed 700, tabular figures | 38 px |
| Nine-hole row label (OUT, IN) | Barlow Condensed 700 | 24 px |
| Selector buttons | Barlow 700 | 16 px |
| Names, par, stroke index, tile lines | Barlow 600 to 700 | 13 to 15 px |

Layout:

- Content is centred with a maximum width of 640 px and a 16 px gutter on each side.
- Gaps between rows and cards are 6 to 10 px. Cards have a 10 to 12 px corner radius, controls 8 px.
- The header is sticky, white, with a 3 px black bottom border. It holds the title and save status, the selectors, the player tiles and the hole-jump row.

Components:

- **Segmented selector.** One outlined box with a 2 px border, split by 2 px dividers. Each option is at least 42 px tall. The selected option is black with white text. The course selector and the round-length selector both use it.
- **Player tile.** A 2 px outlined box with the name, the total in large numerals, then one short line each for score to par, out and in, net, and handicap. The leader's tile is inverted to white on black.
- **Hole-jump row.** A horizontally scrolling row of 36 px circles numbered 1 to 18. Holes with a score are filled black.
- **Hole row.** A 2 px outlined card laid out as a grid: a 48 px column with the hole number, par and stroke index, then one equal column per player, with an 8 px gap.
- **Counter.** The player's name with stroke dots, the score numeral, then a minus and a plus button side by side. Buttons are 46 px tall with a 28 px bold glyph. Minus is outlined, plus is solid black.
- **Score marks.** Par has no mark. Under par gets a 3 px circle in the under colour. Bogey gets a 3 px square in the over colour. Double bogey or worse gets a 6 px double square in the over colour.
- **Nine-hole rows.** Same grid as a hole row, inverted to white on black, showing each player's nine-hole total and score to par.
- **Text inputs.** 2 px border, 8 px radius, 46 px tall, 18 px text. Labels are 13 px bold uppercase above the field.
- **Buttons.** Primary buttons are solid black, at least 48 px tall, 10 px radius. A destructive button is white with the over colour for text and border, and needs a second tap within three seconds to confirm.
- **Save status.** A small pill with a 2 px border in the header. It fills with the over colour when saving fails.
- **Focus.** Every control shows a 4 px outline in the under colour, offset by 2 px.

## Tech and hosting

Amended 1 December 2026: the first draft called for plain HTML with no framework and no build step. Francisco chose a TanStack app instead, the same shape as his other frontends.

A single-page app built with Vite, React, TypeScript, TanStack Router (file routes) and Tailwind v4, plus one JSON data file. It builds to static files. It has no server and no database, so it costs nothing to host and keeps working offline.

```text
agolfcard/
  PLAN.md
  CLAUDE.md
  README.md
  reference/
    punta-carretas.html   the current page, for design reference only
  data/
    courses.json
    SOURCES.md            where each course's numbers came from
  scripts/
    validate-courses.ts
  index.html
  src/
    main.tsx
    index.css             Tailwind theme with the design tokens
    strings.ts            all interface text
    routes/               setup, scoring and history screens
    components/           selector, tile, hole row, counter and the rest
    lib/
      handicap.ts         course handicap, strokes received, net scores
      courses.ts          course types and tee lookups
      validate-courses.ts the validator, shared by the script and the tests
      totals.ts           gross, net, nine-hole and round totals
      summary.ts          plain-text round summary
      store.ts            round state, save and load
```

- Tests run with Vitest (`npm test`) and sit beside the code as `*.test.ts`. The handicap, net-score and totals functions are pure and must be covered.
- A web app manifest and a service worker (`vite-plugin-pwa`) make it installable and usable offline. `courses.json` is bundled with the app, so it needs no fetch of its own.
- Rounds are stored in `localStorage` under one versioned key, with every read and write wrapped in try and catch.
- All interface text sits in one strings file so the language can be switched.
- Barlow and Barlow Condensed are self-hosted through `@fontsource`.
- Hosting is GitHub Pages, deployed from the main branch by a GitHub Actions workflow once the checks pass. The build stays host-agnostic, with relative asset paths and hash routing, so it can move to another host unchanged. See the open decisions for the alternative of publishing it as a Claude artifact.

## Build steps

Eight steps for version 1, in order, then five for version 2. Each ends with a check that must pass before the next one starts.

1. **Set up the repository.** Create the folder layout, a README and the test runner. Check: `npm test` runs and reports zero tests, and `npm run build` succeeds.
2. **Write the handicap module and its tests.** Course handicap, strokes received per hole, net score, and nine-hole handling. Check: tests pass, including a player on 31 at Punta Carretas receiving two strokes on stroke indexes 1 to 13 and one on the rest.
3. **Define the course schema and the validator.** Add Club de Golf del Uruguay and La Tahona as the two entries, using the data in this plan. Check: the validator passes and rejects a file with a duplicated stroke index.
4. **Build the scoring screen.** Port the layout and styles from the Design section and the reference page, extended to four players. Check: a full 18-hole round for four players can be entered at 360 px wide, and totals match a hand calculation.
5. **Build round setup with the two-course selector.** Check: a round can be started on either course, on 18 holes or either nine, with a different tee per player.
6. **Add saving, round history and the copy button.** Check: reload the page mid-round and nothing is lost; the copied text matches the screen.
7. **Complete the data for both courses.** The men's tees for both courses are already in this plan. Francisco confirms them against the clubs' printed cards. Record the source and date for each. Check: the validator passes, and no rating, slope or stroke index is left empty for a tee that the selector offers.
8. **Make it installable and deploy it.** Add the manifest and service worker, then publish. Check: the page loads with the phone in flight mode after one visit.

Step 7 is now only a confirmation against the clubs' printed cards. Every other step can be finished with the data already in this plan.

Version 2 steps, started only after version 1 is deployed and has been used for a few rounds:

9. **Add the games framework with Stableford and Skins.** Build the registry, the game picker at setup and the result strip. Check: tests pass for both games, including a three-hole skins carry-over.
10. **Add match play, Nassau and fourball better ball.** Check: a test match ends "3 & 2" at the right hole, and a fourball test uses the 90% allowance.
11. **Add Nines and Sixes.** Check: tests cover all four tie cases in Nines and all three partner rotations in Sixes.
12. **Add the handicap preview, putts counter and settle-up screen.** Check: a 97 from tees rated 72.2 with slope 133 and no capped holes shows a differential of 21.1.
13. **Add Wolf, foursomes and greensomes.** These change the scoring row, so they come last. Check: a full Wolf round can be entered with one extra tap per hole.

## Open decisions

Nine choices are Francisco's to make. Each has a default that Claude Code should use if nothing else is said.

- [x] **Where it is published.** Decided 1 December 2026: GitHub Pages, deployed by `.github/workflows/deploy.yml` on every push to main. Original default: a public static site, so any golfer in Uruguay can open it without a Claude account. The alternative is a Claude artifact like the current page, which is private until shared and can sync scores to Claude.
- [ ] **Language.** Default: Spanish interface, with English available from the strings file.
- [ ] **Number of players.** Default: up to four. The current page has three.
- [ ] **Scoring formats.** Default: stroke play with gross and net. Stableford points could be added as a display option if the clubs' competitions use them.
- [ ] **Nine-hole handicaps.** Default: half the 18-hole course handicap, rounded, with strokes given by stroke index within the nine. This is an approximation, since proper nine-hole ratings are not available for these courses.
- [ ] **Who checks the course data.** Default: Francisco confirms each course against a printed card or the club before its `verified` flag is set.
- [ ] **Handicap allowances in games.** Default: the World Handicap System's recommended percentages, adjustable per game. The alternative is full handicap everywhere, which is simpler and common in casual games.
- [ ] **Wolf points.** Default: the 2, 3, 4 and 1 values in the games section. Local versions differ, so the values should be editable.
- [ ] **Stakes.** Default: points only. A value per point could be added later to show amounts.

## Kickoff prompt

Paste this into Claude Code in this folder:

```text
Read PLAN.md and reference/punta-carretas.html before doing anything.

Build the golf scorecard described in PLAN.md. Follow the build steps in order and run each step's check before you start the next. Run steps 1 to 6 in one go, then stop and show me the checks.

Rules:
- Vite, React, TypeScript, TanStack Router and Tailwind v4, as in the Tech and hosting section. No server.
- Follow the Design section of PLAN.md exactly: its tokens, type sizes, layout and components. reference/punta-carretas.html is the working example of that design.
- Only two courses: Club de Golf del Uruguay and La Tahona. Do not research or add any others.
- Use the defaults listed under "Open decisions" unless I tell you otherwise.
- Use the course data in PLAN.md as given. Record the source link and date for each course in data/SOURCES.md. Never guess a number, and never replace one from another website.
- When two sources disagree, stop and ask me.

Version 1 is steps 1 to 8. Do not start the version 2 steps until I ask.

Start with step 1.
```
