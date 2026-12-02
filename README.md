# agolfcard

Live at https://pucho.github.io/agolfcard/

Phone-first golf scorecard for Club de Golf del Uruguay and La Tahona. Pick the
course and tees, enter up to four players, count strokes hole by hole, and see
gross and net totals. Rounds are saved on the phone. A round can carry a game:
Stableford, Skins, match play, Nassau, Nines, fourball, Sixes, Wolf, foursomes
or greensomes.

`PLAN.md` is the brief. `CLAUDE.md` has the working rules.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

## Check it

```bash
npm run typecheck
npm test
npm run validate:courses
npm run build      # static site in dist/
```

## Deploy

A push to `main` runs the checks and publishes to GitHub Pages
(`.github/workflows/deploy.yml`). The page works offline after one visit and
can be added to the phone's home screen.

## Course data

All course numbers live in `data/courses.json`. `data/SOURCES.md` records where
each one came from. To add a course, append an entry and run
`npm run validate:courses`.
