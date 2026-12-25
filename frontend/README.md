# StudyVault Frontend

React + Vite frontend for StudyVault, built with JavaScript, Tailwind CSS, React Router and Axios.

## Run locally

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

On macOS or Linux, use `cp .env.example .env`.

The dev server runs at `http://localhost:5173`. Start the backend first (see the root [`README.md`](../README.md)) so the landing page status card shows **Connected**.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Lint source files with oxlint |

## Configuration

Copy `.env.example` to `.env` and adjust if needed:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

No secrets belong in frontend environment variables.
