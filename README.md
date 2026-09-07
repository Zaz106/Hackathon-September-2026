# Emeris Cross-Campus Load-Shedding Planner

Demo-quality web app that answers one question for a student:

> "I'm at campus X and need power from 10:00 to 14:00 today. Which Emeris campus should I go to?"

Four Johannesburg campuses: Sandton, Ruimsig, Rosebank College, Vega. No database, no auth,
no external APIs. The load-shedding schedule is a deterministic generator, travel times are a
hardcoded 4×4 matrix, and the map is Leaflet + OpenStreetMap tiles.

See `HANDOFF.md` for status, assumptions and next steps.

## Layout

```
campus-outage-planner/
├── api/              ASP.NET Core minimal API (C#, .NET 10) — port 5080
├── web/              Next.js 16 (App Router, TypeScript, Tailwind v4) — port 3000
└── docker-compose.yml
```

## 🐳 Run with Docker (recommended)

**Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

```bash
docker compose up --build
```

- API → <http://localhost:5080>
- Web → <http://localhost:3000>

To stop: `Ctrl+C`, then `docker compose down`.

> **First build** downloads .NET 10 and Node 20 base images (~1 GB) and compiles both projects —
> allow 3–5 minutes. Subsequent builds reuse the layer cache and are much faster.

## Run locally (two terminals)

Requires the [.NET 10 SDK](https://dotnet.microsoft.com/download) and Node 20.

**Terminal 1 — API:**

```bash
cd api
dotnet run            # http://localhost:5080
```

**Terminal 2 — web:**

```bash
cd web
cp .env.local.example .env.local   # optional; defaults to http://localhost:5080
npm install
npm run dev           # http://localhost:3000
```

## API

All endpoints are GET and return JSON. CORS is open to `http://localhost:3000`.

| Endpoint | Example |
|---|---|
| `/campuses` | `curl http://localhost:5080/campuses` |
| `/schedule?stage=4` | `curl "http://localhost:5080/schedule?stage=4"` |
| `/status?stage=4&time=10:30` | `curl "http://localhost:5080/status?stage=4&time=10:30"` |
| `/plan?from=ruimsig&start=10:00&end=14:00&stage=4` | `curl "http://localhost:5080/plan?from=ruimsig&start=10:00&end=14:00&stage=4"` |

Invalid `stage` (not 1–6), unknown `from`, or a bad time window returns `400 { "error": "..." }`.

Expected `/plan` response for the example above:

```json
{"from":"ruimsig","stayPut":false,
 "fullyPowered":[{"campusId":"vega","travelMinutes":35,"poweredUntil":"18:00"},
                 {"campusId":"sandton","travelMinutes":45,"poweredUntil":"24:00"}],
 "partiallyPowered":[{"campusId":"rosebank","travelMinutes":40,"poweredFrom":"10:00","poweredUntil":"12:00"}]}
```

## Schedule rule

The day has 12 two-hour slots (slot 0 = 00:00–02:00). At stage `s` (1–6), block `b` is off during
slots `[3b, 3b + s)` wrapping modulo 12. Campus blocks: Sandton 0, Ruimsig 1, Rosebank College 2, Vega 3.

At stage 4 that gives: Sandton off 00:00–08:00, Ruimsig off 06:00–14:00, Rosebank off 12:00–20:00,
Vega off 00:00–02:00 and 18:00–24:00.
