![Campus Planner on desktop and mobile](.github/assets/banner.jpg)

# Campus Planner

Load-shedding cuts power to different parts of Johannesburg at different times. This app tells a student which campus will have power for the hours they want to study, and how far away it is.

Built by a team of two at our September 2026 campus hackathon. **We came 2nd.**

![Choosing a campus and stage, and seeing where to go](.github/assets/demo.webp)

## What it does

- **Plans your day:** choose your campus and hours, and it ranks the others by power, then travel time.
- **Shows it on a map:** green campuses have power, red ones don't, with a line to the best option.
- **Covers every stage:** stages 1 to 6, with each campus's outages for the day on one timeline.
- **Shows where you are:** share your location to see yourself next to the campuses.

The outage schedule and travel times are sample data made for the hackathon, not a live feed.

## Built with

Next.js 16, React 19, TypeScript, Leaflet and OpenStreetMap on the front. ASP.NET Core and C# on .NET 10 behind it.

## Run it

With Docker:

```bash
docker compose up --build
```

Or in two terminals, with the .NET 10 SDK and Node 20 or newer:

```bash
cd api && dotnet run
```

```bash
cd web && npm install && npm run dev
```

Open [localhost:3000](http://localhost:3000). The API runs on port 5080.
