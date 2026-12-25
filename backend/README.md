# StudyVault Backend

Modular Express.js API for StudyVault (ES modules).

## Prerequisites

- Node.js `>=20.19.0`
- npm `>=10`

## Setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

## Scripts

- `npm run dev` — Start the server with Node's `--watch` mode.
- `npm start` — Start the server once with Node.

## Environment Variables

| Variable | Description | Default |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment (`development`, `production`) | `development` |
| `PORT` | HTTP port for Express | `5000` |
| `CLIENT_ORIGIN` | Comma-separated allowed CORS origins | `http://localhost:5173` |

## API Endpoints

- `GET /` — API root metadata
- `GET /api/health` — Health check (`200 OK`)
- `/api/auth`, `/api/users`, `/api/subjects`, `/api/notes`, `/api/admin` — Reserved route modules for upcoming milestones (`501 Not Implemented`)
