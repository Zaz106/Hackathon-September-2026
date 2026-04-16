# Hackathon (Frontend + Backend)

## Work together without stepping on each other

1. Create a `feature/<name>` branch for each task (ex: `feature/ui-home`, `feature/api-add-task`).
2. Commit often with small, focused commits (avoid mixing unrelated changes).
3. Before starting work each session, pull the latest changes:
   - `git pull origin main`
4. Push your branch and open a Pull Request into `main`.
5. Resolve conflicts by keeping changes scoped to the files your branch touches.
   - If you edit the same file, coordinate early and merge frequently.

## Run the app (frontend + backend) with Docker Compose

From the repo root (`D:\Hackathon - May 2026`), run:

```powershell
docker compose build
docket compose run
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend: runs inside Docker on port `8080`, exposed as `5000` by the compose file.

To stop everything:

```powershell
docker compose down
```

## Notes

- This repository is intended for easy cloning. After a fresh clone, use `docker compose up --build` (no local Node/.NET setup required).
- If you need faster rebuilds after the first build, you can rerun `docker compose up --build` when you change code.

