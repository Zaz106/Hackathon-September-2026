# Handoff

## Status
- [x] API code written: `GET /campuses`, `/schedule`, `/status`, `/plan` (see `api/`)
- [ ] **API compiled and smoke-tested with `dotnet` — NOT DONE.** The machine that produced this
      handoff had no .NET SDK and the brief forbids installing one. The endpoint rules were
      cross-checked with a JavaScript port of the same logic and a mock API was used to drive the
      UI, but `dotnet build` has never been run on `api/`. Do this first (Next steps, item 1).
- [x] Frontend scaffolded: Next.js 16.3.4, TypeScript, Tailwind v4, App Router, `src/` dir
- [x] `web/src/lib/api.ts` typed fetch helpers, `NEXT_PUBLIC_API_URL` with `.env.local.example`
- [x] Controls: `StageSelect`, `TimeScrubber` (0–1439, step 15, 150 ms debounce), `PlanForm`
- [x] `OutageTimeline` (4 rows, red outage bars, white scrubber line, plain divs)
- [x] `PlanPanel` (ranked alternatives / "Stay at X" / "No campus is powered for this window")
- [x] `CampusMap` (plain `leaflet` in `useEffect`, `next/dynamic` with `ssr: false`, fit bounds once,
      circle markers recoloured in place, polyline home → first fully powered option)
- [x] Permitted extras: marker hover tooltip (name, powered/off, next change) and "Copy plan as text"
- [x] `npm run build` and `npm run lint` pass clean in `web/`
- [x] UI exercised in headless Chromium against a mock of the API: default state, home = Ruimsig
      (polyline drawn, Vega ranked best), stage 6 at 07:00, invalid window shows the API's 400
- [x] `README.md` with two-terminal run steps

## How to run
See `README.md`. Short version: `cd api && dotnet run` (port 5080), then in a second terminal
`cd web && npm install && npm run dev` (port 3000).

## Assumptions made
1. **Target framework `net10.0`**, matching `backend/backend.csproj` already in this repo. If your
   SDK differs, change `<TargetFramework>` in `api/api.csproj`.
2. The project lives in `campus-outage-planner/` next to the repo's existing `backend/`,
   `frontend/` and `docker-compose.yml`, which were left untouched. `api/` is not added to the
   root `.sln`.
3. **Schedule rule implemented literally**: block `b` off during slots `[3b, 3b + stage)` mod 12,
   blocks Sandton 0, Ruimsig 1, Rosebank 2, Vega 3. Consequence: at stage 4 Sandton is off
   00:00–08:00 and therefore powered for the brief's default window (10:00–14:00), so the app
   opens on "Stay at Sandton — powered all window". The brief's example JSON (Sandton off
   06:00–14:00) corresponds to block 1 under this rule, not block 0. To open the demo on a
   "move" recommendation, change the default `home` to `"ruimsig"` in `web/src/app/page.tsx`
   (one line) or reassign blocks in `api/Campuses/CampusSeed.cs`.
4. Outage ranges are merged within the day only. An outage that wraps midnight is reported as two
   ranges (e.g. Vega at stage 4: 00:00–02:00 and 18:00–24:00). End-of-day is written `"24:00"`.
5. `/status` `nextChange` is `null` when the powered state does not flip again before 24:00
   (an outage that runs to 24:00 also gives `null`).
6. `/plan` `poweredUntil` for a fully powered campus is the start of its next outage after the
   window, or `"24:00"` if none. For partially powered campuses `poweredFrom`/`poweredUntil` is the
   longest powered stretch clipped to the window; ranking is total powered minutes in the window
   descending, then travel minutes ascending.
7. When `stayPut` is true the API still returns `fullyPowered`/`partiallyPowered`; the UI lists
   them under "Also powered for the whole window" and draws no polyline.
8. The plan is also refetched when the stage changes (not only on form changes), because the
   plan depends on the stage.
9. Small files added beyond the brief's file list: `api/Schedule/TimeText.cs` (HH:mm parse/format),
   `api/Schedule/CampusSchedule.cs` and `api/Planning/RelocationPlan.cs` (response records),
   `web/src/lib/time.ts` (HH:mm helpers).
10. ESLint was kept (create-next-app default). The Geist font import was removed so `next build`
    needs no network access. The scaffold's `AGENTS.md`, `CLAUDE.md`, nested `README.md`,
    nested `.gitignore` and sample SVGs were deleted; there is one `.gitignore` at the project root.
11. Coordinates (`CampusSeed.cs`) and travel minutes (`TravelMatrix.cs`) are placeholders marked
    `// TODO`.

## Known issues
- `api/` has never been compiled (see Status). Expect at most small compile fixes.
- Map tiles need internet access to `tile.openstreetmap.org`; markers and the polyline work without it.
- `<input type="time">` renders in the browser's locale (12-hour clock on some machines); the
  values sent to the API are always `HH:mm`.
- Scrubber max is 1439 with step 15, so the last reachable position is 23:45.
- No automated tests.

## Next steps (ordered)
1. `cd api && dotnet build && dotnet run`, then curl the four endpoints (examples and the expected
   `/plan` JSON are in `README.md`) and confirm the shapes match the brief.
2. Decide the default home campus for the demo (Assumption 3).
3. Correct campus coordinates and travel minutes (both marked `// TODO`).
4. Run both projects together and rehearse: change stage, drag the scrubber, switch home campus,
   press "Copy plan as text".
