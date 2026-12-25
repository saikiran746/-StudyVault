# StudyVault — Production Deployment Guide

## 1. Target Architecture
- **Frontend:** Vercel (`frontend/`, Vite build → `dist/`, SPA rewrites in `frontend/vercel.json`).
- **Backend:** Render (`render.yaml`, `rootDir: backend`, `region: singapore`, `plan: starter`, `buildCommand: npm ci`, `startCommand: npm start`, bound to `0.0.0.0:$PORT`).
- **Persistent Disk (Render):** Mounted at `/var/data` (1 GB) for SQLite (`SQLITE_DB_PATH=/var/data/studyvault.db`) and uploaded documents (`NOTES_UPLOAD_DIR=/var/data/uploads/notes`). SQLite migrations run idempotently on server startup.
- **Database (Notes Metadata):** MongoDB Atlas (`MONGODB_URI`, `MONGODB_DB_NAME=studyvault`).

## 2. Environment Variables

### Backend (Render)
- `NODE_ENV=production`
- `PORT=5000` (or Render-assigned `PORT`)
- `CLIENT_ORIGIN=https://<your-vercel-domain>`
- `SQLITE_DB_PATH=/var/data/studyvault.db`
- `NOTES_UPLOAD_DIR=/var/data/uploads/notes`
- `MONGODB_URI=<atlas-connection-string>`
- `MONGODB_DB_NAME=studyvault`
- `JWT_SECRET=<strong-random-secret>`
- `JWT_EXPIRES_IN=7d`

### Frontend (Vercel)
- `VITE_API_BASE_URL=https://<your-render-backend-domain>/api`

## 3. Health Checks
- `GET /api/health` — API liveness
- `GET /api/health/database` — SQLite connectivity
- `GET /api/health/mongodb` — MongoDB Atlas connectivity
