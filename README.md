# AI PM Workshop — Minimal React + Express + Sequelize template

[![Deploy on Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/YuliyaAdarchanka/ai-pm-course-lesson1-1-workshop)

This minimal template uses React (Vite) for the frontend, Node/Express for the backend, and Sequelize for database access. It is configured to use SQLite for local development (no DB to install) and Postgres on Render (free tier). The project is small and easy to extend for prototypes.

**Stack**
- Frontend: React 18 via Vite (JS)
- Backend: Node.js + Express (ES modules)
- ORM: Sequelize (SQLite locally, Postgres on Render via `DATABASE_URL`)
- Deploy: Render (free web service + free Postgres) via `render.yaml`

**Project structure**
```
.
├── backend/
│   ├── package.json
│   ├── server.js
│   └── db.js
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       └── styles.css
├── Dockerfile
├── render.yaml
├── .env.example
├── .gitignore
├── .dockerignore
└── README.md
```

**Local development**

No database to install — SQLite is built in.

Terminal 1 — backend:
```bash
cd backend
npm install
npm run dev
```

Terminal 2 — frontend:
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

**Deploy to Render**

1. Push this repo to GitHub.
2. In Render, choose "New" → "Blueprint" and connect the repo.
3. Render will provision a free Postgres database and inject `DATABASE_URL` into the web service. The `render.yaml` uses the exact resource names required to avoid creating duplicate services.

Notes: Render's free web service sleeps after inactivity (expect a cold start ~30s). Render's free Postgres may expire after 30 days of inactivity.

**Endpoints**
- `GET /api/hello` — returns `{ message: "Hello from the backend 👋" }`.
- `GET /api/health` — runs `sequelize.authenticate()` and returns `{ status: "ok", db: "sqlite" }` (or `"postgres"` in production).
- `GET /` — serves the built frontend (after `frontend` is built and `dist/` copied to `backend/public`).

**Verification steps**

1. `cd backend && npm install && PORT=3001 node server.js` — server boots, logs `db: sqlite`, and creates `backend/data.sqlite`.
2. `curl http://localhost:3001/api/health` → `{"status":"ok","db":"sqlite"}`.
3. `curl http://localhost:3001/api/hello` → `{"message":"Hello from the backend 👋"}`.
4. `cd frontend && npm install && npm run build` — builds to `frontend/dist`.
5. Copy `frontend/dist` into `backend/public`, restart backend, then `curl http://localhost:3001/` should return the built `index.html`.
6. Docker is not required for any of the above steps.
