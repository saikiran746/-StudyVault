# StudyVault — Backend Architecture

## Folder Structure

```text
backend/
├── src/
│   ├── config/        # Environment loading (env.js) and CORS policy (cors.js)
│   ├── controllers/   # HTTP request/response handlers
│   ├── middleware/    # Cross-cutting middleware (notFound.js, errorHandler.js)
│   ├── models/        # Reserved for database schemas/models (Milestone 3.2+)
│   ├── routes/        # Modular Express routers mounted under /api
│   ├── services/      # Business logic and data access layer
│   ├── utils/         # Shared helpers (apiResponse.js)
│   ├── app.js         # Express app configuration and middleware pipeline
│   └── server.js      # HTTP server startup and graceful shutdown
├── .env.example       # Safe environment template
└── package.json
```

## Request Flow

1. **CORS (`config/cors.js`)**: Validates the `Origin` header against `CLIENT_ORIGIN`. Disallowed origins receive `403`.
2. **Body Parsing**: `express.json({ limit: '1mb' })` and `express.urlencoded({ extended: true, limit: '1mb' })`.
3. **Routing (`routes/index.js`)**: Dispatches `/api/health` and reserved domain routers (`/api/auth`, `/api/users`, `/api/subjects`, `/api/notes`, `/api/admin`).
4. **Controllers & Services**: Controllers read request inputs, delegate to services, and return consistent JSON responses.
5. **404 & Error Handling**: Unmatched routes hit `notFound.js` (`404`); thrown or forwarded errors hit `errorHandler.js` (`4xx`/`500` JSON without leaking stack traces).
