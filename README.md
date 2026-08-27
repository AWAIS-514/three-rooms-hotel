# The Three Rooms

A hotel booking website (`/`) and a staff admin tool (`/admin`).

## Requirements

- **Node 22.18+** — the server runs TypeScript directly, which needs this version.
- **PostgreSQL** running locally, with a role that can create databases.
  A default Homebrew or Postgres.app install works out of the box.
  See [Installing PostgreSQL](#installing-postgresql) if you don't have it yet.

## Installing PostgreSQL

Only needed if `psql` is missing or nothing is listening on `:5432`. Pick one:

**Homebrew (macOS)**

```bash
brew install postgresql@16
brew services start postgresql@16   # start now and on every login
```

This creates a database cluster with a role matching your macOS username and no
password — which is what the default `DATABASE_URL` expects.

**Postgres.app (macOS, GUI)**

Download from https://postgresapp.com, move it to Applications, open it. To get `psql` on your PATH:

```bash
sudo mkdir -p /etc/paths.d && echo /Applications/Postgres.app/Contents/Versions/latest/bin | sudo tee /etc/paths.d/postgresapp
```

Check it's up:

```bash
pg_isready        # -> "accepting connections"
```

## Setup

```bash
npm install
```

Optionally create a `.env` (see [Configuration](#configuration)). You can skip
this for local development — every setting has a working default.

## Run everything

```bash
npm start
```

This creates the database, applies the schema, seeds sample data, then starts the
API and the web app together.

| What       | URL                         |
| ---------- | --------------------------- |
| Website    | http://localhost:5173       |
| Admin tool | http://localhost:5173/admin |
| API        | http://localhost:4000/api   |

Admin login: `awais@hotel.test` / `password123`

Stop with `Ctrl+C`.

## Run the pieces separately

```bash
npm run db:setup                 # create the database, apply schema.sql, seed
npm --workspace server run dev   # API only, on :4000
npm --workspace client run dev   # web app only, on :5173
```

## Configuration

The server connects to `postgres://localhost:5432/hotel_web_app` by default and
creates that database if it is missing.

To point at a different database (a different host, or Postgres that needs a
password), copy `.env.example` to `.env` and set `DATABASE_URL`:

```
DATABASE_URL=postgres://user:password@localhost:5432/hotel_web_app
```

Other settings (`PORT`, `CORS_ORIGINS`, `ADMIN_ACCOUNTS`, `JWT_SECRET`) also have
local-dev defaults. Set any of them in `.env` to override the default; leave them
unset to use it.

## Troubleshooting

- **`ECONNREFUSED` on start** — PostgreSQL isn't running, or isn't listening where
  `DATABASE_URL` expects. Start it and try again.
- **`permission denied to create database` / `must be superuser to create extension`**
  — the role in `DATABASE_URL` lacks privileges. Use a superuser role, or create
  the `hotel_web_app` database and the `btree_gist` extension yourself, then run
  `npm run db:migrate && npm run db:seed`.
- **Port 4000 or 5173 already in use** — stop the other process, or change `PORT`
  in `.env` (the API) / `client/vite.config.ts` (the web app).

## Inspecting the database

The data lives in your local PostgreSQL server (database `hotel_web_app`), not in
any file in this repo. Create and seed it first if you haven't:

```bash
npm run db:setup
```

Then browse it with `psql`:

```bash
psql hotel_web_app -c '\dt'                      # list tables
psql hotel_web_app -c 'SELECT * FROM rooms;'
psql hotel_web_app -c 'SELECT * FROM bookings LIMIT 20;'
psql hotel_web_app                               # interactive shell: \d <table>, \q to quit
```

If your Postgres needs a user/password, pass the full URL instead:

```bash
psql "$DATABASE_URL" -c '\dt'
```

For a GUI, connect [TablePlus](https://tableplus.com), [pgAdmin](https://www.pgadmin.org),
or Postgres.app to host `localhost`, port `5432`, database `hotel_web_app`.

Admin logins are **not** stored in the database — they come from the
`ADMIN_ACCOUNTS` setting (`email:password` pairs), defaulting to
`awais@hotel.test` / `password123` and `ahmad@hotel` / `password123`.

## Other commands

```bash
npm run db:migrate   # apply schema.sql only
npm run db:seed      # re-seed sample data
npm run lint         # ESLint
npm run format       # Prettier
npm run typecheck    # tsc --noEmit
```
