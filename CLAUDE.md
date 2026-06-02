# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

This is a two-package repo. `backend/` and `frontend/` each have their own `package.json` — install dependencies in each. There is no root `package.json`, no lint setup, and no test framework configured.

Backend (Node + Express, ES modules):
```bash
cd backend && npm install
npm run dev      # node --watch server.js — hot reload on file change
npm start        # plain node server.js
```

Frontend (Vite + React):
```bash
cd frontend && npm install
npm run dev      # Vite dev server on :5173, proxies /api → :3001
npm run build    # outputs to frontend/dist
npm run preview  # serve the production build
```

Production-style local check (serves frontend from backend):
```bash
cd frontend && npm run build
# copy frontend/dist into backend/public, then:
cd ../backend && NODE_ENV=production node server.js
```

## Architecture

### Dual-dialect Sequelize (single config, two databases)

[backend/db.js](backend/db.js) inspects `DATABASE_URL` at startup and picks the dialect: a `postgres://`/`postgresql://` URL gives Postgres with SSL (Render), anything else falls back to SQLite at `./data.sqlite`. The same model files run against both. This is exposed as `dbKind` and surfaces in `GET /api/health`.

The schema is created by `sequelize.sync()` on boot — there are no migrations. Schema changes must be safe for both SQLite (loose typing) and Postgres. Because of this, [backend/models/Application.js](backend/models/Application.js) stores `selectedClasses` as `TEXT` with custom `get`/`set` that JSON-serialize the array, rather than using a Postgres-only `ARRAY` or `JSONB` type.

### Production = backend serves the SPA

In dev, the frontend runs on Vite (:5173) and proxies `/api` to the backend (:3001) — see [frontend/vite.config.js](frontend/vite.config.js). In production, there is no separate frontend server: [backend/server.js](backend/server.js#L81-L88) only mounts `express.static('public')` + a `*` SPA fallback when `NODE_ENV=production`, and the Dockerfile copies `frontend/dist` into `backend/public` to make this work. Don't add the static handler unconditionally — it would shadow Vite during local dev.

### Render deployment via Blueprint

[render.yaml](render.yaml) provisions a free Postgres database and a Docker web service in one Blueprint apply. The resource names (`ai-workshop-db`, `ai-workshop-web`) are referenced by `DATABASE_URL`'s `fromDatabase` block — renaming them will break the wiring and may create duplicate services. The healthcheck path is `/api/health`, which calls `sequelize.authenticate()`, so a DB outage will fail the deploy.

### Validation is duplicated client- and server-side

The signup form has two validation layers that must stay in sync:
- Client: `validate()` in [frontend/src/App.jsx](frontend/src/App.jsx) gates submit.
- Server: inline checks at the top of `POST /api/applications` in [backend/server.js](backend/server.js#L31-L79) are authoritative and return Russian error messages.

The pricing table (`PRICE_BY_COUNT` server, `PRICING` client) and the class IDs (`VALID_CLASSES` server, `CLASSES` client) are also duplicated. If you change the set of classes or prices, update both files — there is no shared module.

UI strings and validation errors are in Russian; preserve language when editing user-facing copy.
