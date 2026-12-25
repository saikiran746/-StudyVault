# StudyVault

StudyVault is a full-stack **student notes and study material management system**. Its goal is to give students one calm, reliable workspace to upload, organize, search, share and download academic materials.

> **Milestone 1 — Foundation.** This repository currently contains the project setup, responsive landing page, modular Express backend, `GET /api/health` endpoint and a live frontend-to-backend connection check. Authentication, databases, file uploads and CRUD operations are intentionally **not** implemented in this milestone.

## What works now

- Responsive StudyVault landing page built with React, Vite and Tailwind CSS.
- Client-side routing with React Router (`/`, `/notes` preview, and a 404 page).
- Axios API client with a configurable base URL.
- Live backend status card: **Connected**, **Disconnected** or **Checking**, with a retry action.
- Express API with separated routes, controllers, services, middleware and configuration.
- CORS restricted to the configured frontend origin(s).
- Environment-based configuration using `.env.example` templates.
- `GET /api/health` returning the expected health payload.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, JavaScript (JSX), Tailwind CSS 3, React Router 7, Axios, Inter variable font |
| Backend | Node.js, Express 4, JavaScript (ES modules), dotenv, cors |
| Tooling | npm, Vite build, oxlint, Node `--watch` |

## Project structure

```text
StudyVault/
├── frontend/
│   ├── public/
│   │   └── studyvault-mark.svg
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── BackendStatus.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Icon.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── WorkspacePreview.jsx
│   │   ├── context/
│   │   ├── hooks/
│   │   │   └── useBackendHealth.js
│   │   ├── layouts/
│   │   │   └── MainLayout.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── NotesPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── health.service.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── postcss.config.js
│   ├── README.md
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── cors.js
│   │   │   └── env.js
│   │   ├── controllers/
│   │   │   └── health.controller.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── notFound.js
│   │   ├── models/
│   │   ├── routes/
│   │   │   ├── health.routes.js
│   │   │   └── index.js
│   │   ├── services/
│   │   │   └── health.service.js
│   │   ├── utils/
│   │   └── server.js
│   ├── .env.example
│   ├── package-lock.json
│   └── package.json
├── docs/
│   └── PROJECT_PLAN.md
├── .gitignore
└── README.md
```

Folders shown without files are reserved for upcoming milestones and currently contain `.gitkeep` placeholders.

## Prerequisites

- Node.js **20.19 or newer** (verified with Node.js 24.14.0)
- npm **10 or newer** (verified with npm 11.9.0)

## Getting started

Open two terminals: one for the backend and one for the frontend. Run the backend first so the landing page can connect to it.

### 1. Start the backend

```powershell
cd StudyVault/backend
npm install
Copy-Item .env.example .env
npm run dev
```

On macOS or Linux, use `cp .env.example .env` instead of `Copy-Item`.

- API base URL: `http://localhost:5000`
- Health endpoint: `http://localhost:5000/api/health`
- `npm run dev` restarts the server automatically with Node's built-in watcher.

### 2. Start the frontend

In a second terminal:

```powershell
cd StudyVault/frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173` in a browser. The backend status card in the hero section should show **Connected**.

`.env` files are local configuration only and must not be committed. No real secrets are required for this milestone.

## Environment variables

### Backend (`backend/.env`)

| Variable | Purpose | Default if omitted |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment label | `development` |
| `PORT` | Port for the Express server | `5000` |
| `CLIENT_ORIGIN` | Comma-separated list of frontend origins allowed by CORS | `http://localhost:5173` |

### Frontend (`frontend/.env`)

| Variable | Purpose | Default if omitted |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base URL of the API, including the `/api` prefix | `http://localhost:5000/api` |

Only variables prefixed with `VITE_` are exposed to the browser. Never place secrets in frontend environment variables.

## Available scripts

### Frontend (`frontend/package.json`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port 5173 |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build on port 4173 |
| `npm run lint` | Run oxlint |

### Backend (`backend/package.json`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API with Node's watch mode |
| `npm start` | Start the API once with Node |

## Health API

**Request**

```http
GET http://localhost:5000/api/health
```

**Response — `200 OK`**

```json
{
  "success": true,
  "message": "StudyVault backend is running",
  "status": "OK"
}
```

Quick checks:

```powershell
curl.exe http://localhost:5000/api/health
```

```bash
curl http://localhost:5000/api/health
```

The frontend calls this endpoint through Axios (`src/services/health.service.js`) and shows **Connected** only when the response contains `success: true` and `status: "OK"`. If the request fails or the payload is unexpected, it shows **Disconnected**.

## Documentation

See [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md) for the project introduction, problem statement, proposed solution, objectives, planned features, architecture, database responsibilities, milestones and four-member team structure.

## Current scope and next steps

This submission stops at **Milestone 1**. The following are intentionally out of scope for now:

- Database setup (no SQLite or MongoDB yet)
- Authentication or JWT
- File upload or storage
- Note CRUD, search or sharing implementation
- Deployment configuration

The next milestone begins only after this foundation is reviewed and approved.
