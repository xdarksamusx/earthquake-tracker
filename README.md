# Earthquake Tracker

![Tests](https://github.com/xdarksamusx/earthquake-tracker/actions/workflows/test.yml/badge.svg)

REST API for tracking earthquakes from the USGS feed. Users can create an account and keep a personal watchlist of regions.

## Tech stack

- Node.js 22, TypeScript, Express
- PostgreSQL with hand-written SQL (`pg` library, parameterized queries)
- JWT authentication with bcrypt password hashing
- Vitest and Supertest for API tests
- GitHub Actions CI (runs the tests against a real PostgreSQL service on every push)

## Features

- Ingests the USGS weekly earthquake feed into PostgreSQL, grouping quakes by region
- Filter earthquakes by minimum magnitude with a result limit
- Register and log in, with passwords hashed and sessions handled by JWTs
- Private watchlist: each user sees and edits only their own entries

## API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Health check |
| GET | `/earthquakes?minMag=5&limit=20` | No | Recent earthquakes, newest first (limit max 500) |
| GET | `/regions` | No | List of regions |
| POST | `/auth/register` | No | Create an account (`email`, `password` of 8+ characters) |
| POST | `/auth/login` | No | Returns a JWT token |
| GET | `/watchlist` | Yes | List your watched regions |
| POST | `/watchlist` | Yes | Add or update a region (`regionId`, `minMagnitude`) |
| DELETE | `/watchlist/:id` | Yes | Remove an entry |

Protected routes expect the header `Authorization: Bearer <token>`.

## Database

Four tables: `regions`, `earthquakes`, `users` and `watchlist`. Each earthquake belongs to a region (one-to-many), and the `watchlist` table links users to regions (many-to-many). The schema is in `db/schema.sql`.

## Run it locally

Requires Node 22 and PostgreSQL.

```bash
git clone https://github.com/xdarksamusx/earthquake-tracker.git
cd earthquake-tracker
npm install

createdb quakes
psql quakes -f db/schema.sql
```

Create a `.env` file in the project root:

```
DATABASE_URL=postgres://YOUR_USER@localhost:5432/quakes
JWT_SECRET=a-long-random-string
```

Load the earthquake data, then start the server:

```bash
npx tsx src/ingest.ts
npm run dev
```

The API runs at `http://localhost:3000`. Run the tests with `npm test`.

## Status

The backend is complete, tested, and deployed on Railway:
https://earthquake-tracker-production.up.railway.app

Try: `/health` and `/earthquakes?minMag=5&limit=5`

Still to come: a React frontend with a Leaflet map and Chart.js charts.