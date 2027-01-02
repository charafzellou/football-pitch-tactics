# Football Pitch Tactics

Football Pitch Tactics is a single-player football (soccer) management game that runs in the browser, inspired by classics such as Cyberfoot. Pick a Premier League or La Liga club, set the formation and starting eleven, play matchdays and run the finances. Built with Nuxt, Vue, TypeScript and SQLite.

## Status

Playable work in progress, run locally. There is no login: each browser gets its own save through a cookie, and all saves share one SQLite file. It is not built to be exposed publicly.

## Features

- Match simulation from weighted events, driven by tactics, player ability, fitness, injuries and cards.
- Live matchday with a half-time break, up to five substitutions and tactical changes during the match.
- Four formations (4-4-2, 4-5-1, 4-3-3, 3-5-2) and a saved starting eleven.
- Full league matchdays: other fixtures are simulated, with table and recent form.
- Transfers, offers, contracts, player development, retirement and youth intake.
- Club finances: ticketing, sponsors, stadium, facilities, loans, insolvency and a four-season projection.
- Board expectations, multiple seasons and history. The game can end a save when the board sacks the manager, but the new game screen has no option to turn this on, so it is off.
- Colour themes and synthesised sound effects.

## Run locally

Requirements: [Bun](https://bun.sh) and [Node.js](https://nodejs.org) (22.22.3 or newer on the 22 line, 24.15 or newer on the 24 line, or 26).

```bash
git clone https://github.com/charafzellou/football-pitch-tactics.git
cd football-pitch-tactics/frontend
bun install
bun run db:setup    # creates and seeds db.sqlite
bun run dev         # http://localhost:8080
```

Running `bun run db:setup` again reseeds the template clubs and players that new games are copied from. Existing saves are kept.

From the repository root, `make setup` installs Bun and the dependencies and sets up the database, and `make frontend-run` starts the development server. Neither deletes the database or `bun.lock`.

For a production build, from `frontend/`:

```bash
bun run build
PORT=8080 node .output/server/index.mjs
```

Start it from `frontend/`, because the database path is `./db.sqlite` relative to the working directory.

## Docker

```bash
docker compose up --build frontend    # http://localhost:8080
```

The image contains a freshly seeded database, copied into the `data` volume when the volume is first created. Later schema changes are not applied to an existing volume.

The `nginx` service serves ports 80 and 443 and needs `fullchain.pem` and `privkey.pem` in `nginx/ssl/football-pitch-tactics.com/`. With those in place, `docker compose up --build` starts both services.

## Tests

```bash
cd frontend
bun run test
bun run test:coverage
```

The tests cover the game rules and helpers, not the database code, API routes or pages. See [testing](docs/technical/testing.md). GitHub Actions runs type checks, tests and a build, and starts the Docker Compose stack.

## Project structure

| Path | Content |
|---|---|
| `frontend/app` | Pages, components and Pinia stores |
| `frontend/server/api` | HTTP routes |
| `frontend/server/core` | Game rules: match engine, season, economy, transfers |
| `frontend/server/db` | Drizzle schema, migrations, seed and squad data |
| `frontend/shared` | Rules used by both client and server |
| `frontend/scripts` | Simulation, calibration and verification scripts |
| `docs` | [Game rules and technical documentation](docs/README.md) |

## Licence

[GNU Affero General Public License v3.0](LICENSE). Club and player names in the seed data belong to their respective owners; the project is not affiliated with any league or club.
