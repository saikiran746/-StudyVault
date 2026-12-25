# StudyVault — QA Test Report

## 1. Test Environment
- **Runtime:** Node.js `v24.14.0`, npm `11.9.0`, Windows.
- **Databases:** Isolated `:memory:` SQLite databases for automated tests; live SQLite (`data/studyvault.db`) + MongoDB Atlas (`studyvault`) verified via health endpoints.
- **Test Runner:** Node.js built-in `node --test`.

## 2. Automated Backend Test Coverage (`10/10` Suites Passing)
1. **SQLite Database (`database.test.js`):** Connection, migrations, idempotency, user/subject CRUD, unique/FK constraints, `LEFT JOIN`.
2. **Authentication (`auth.test.js`):** Registration, duplicate email/student ID, password confirmation, `bcryptjs` hashing, login, inactive user rejection, JWT generation, admin CLI creation.
3. **Middleware (`middleware.test.js`):** Missing/malformed/invalid/expired JWTs, `HS256` enforcement, `GET /api/auth/me`, `403` role checks, DB-role precedence, inactive/deleted user rejection.
4. **MongoDB (`mongodb.test.js`):** `Note` schema validation, defaults, timestamps, indexes, missing URI handling.
5. **Notes CRUD (`notes.test.js`):** Creation, SQLite subject check, ownership, pending/approved visibility, search, pagination, `filePath` stripping.
6. **File Uploads (`upload.test.js`):** PDF/DOCX/PPT/PPTX validation, duplicate `409` protection, path traversal prevention, cleanup on delete.
7. **Downloads & Streams (`download.test.js`):** Approved download streaming, `Transform` byte counting, `Writable`/`Buffer` utilities, `downloadCount` increment only on success.
8. **Admin Moderation (`adminModeration.test.js`):** Admin listing, pending queue, approve/reject workflows, missing-file rejection.
9. **Management APIs (`management.test.js`):** Subject CRUD, referenced-subject `409`, user search/filter/status, self/last-admin protection, dashboard stats.

## 3. Frontend Verification
- `npm run lint` (`oxlint`): `0 errors` across 55 files.
- `npm run build` (`vite build`): `129` modules bundled cleanly in `1.65s`.
