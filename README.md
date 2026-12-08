# Slate

Slate is a classroom platform with a React + TypeScript frontend, an Express + TypeScript API, and PostgreSQL-backed accounts, courses, enrollments, class sessions, and attendance.

## Requirements

- Node.js 20 or newer
- npm
- Docker Desktop with Docker Compose

## Database

Set `POSTGRES_PASSWORD` in the root `.env` file, then start PostgreSQL:

```powershell
docker compose up -d postgres
docker compose ps
```

The schema initializer creates users (with a student or teacher role), courses, course enrollments, class sessions, and attendance records. PostgreSQL stores the data in the `postgres_data` named volume. The initializer runs automatically only when PostgreSQL first initializes an empty data volume.

If the database volume was already initialized before the schema was added, apply the initializer once manually:

```powershell
docker compose exec postgres psql -U classroomlite -d classroomlite -f /docker-entrypoint-initdb.d/001_schema.sql
```

If `POSTGRES_USER` or `POSTGRES_DB` is set to a non-default value in `.env`, use that value in the command instead. `docker compose down` preserves the database volume; `docker compose down -v` removes it and its data.

## Frontend

```powershell
cd frontend
npm install
npm run dev
```

For local development, open the Vite URL (usually `http://localhost:5173`). The frontend sends API requests through the Vite proxy to the backend at `http://localhost:4000`. Register or log in with a database-backed teacher or student account.

Build the frontend with `npm run build`.

## Backend

In another terminal:

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

The API listens at `http://localhost:4000` by default. `GET /health` checks both the API and PostgreSQL connection. The database-backed API is mounted under `/api/v1`.

Authentication endpoints use `POST /api/v1/auth/register` and `POST /api/v1/auth/login`. Course, enrollment, session, and attendance operations are available through `/api/v1/classrooms`, `/api/v1/sessions`, `/api/v1/attendance`, and `/api/v1/users/:id/...`.

Build and run the compiled server with `npm run build` and `npm start`.

## Project layout

- `frontend/` — Vite app, Slate interface, database-backed API client, page routes, and shared TypeScript types.
- `backend/` — Express server, PostgreSQL access, authentication, and course, session, enrollment, and attendance routes.

In Docker Compose, Nginx serves the production frontend and proxies `/api/` requests to the backend service.
