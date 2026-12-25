# StudyVault — Quality Audit Report

## 1. Architecture Audit
- **Frontend (`frontend/`):** React 19 + Vite 8 + Tailwind CSS 3.4 + React Router 7 + Axios. Clean separation of `components/ui/`, `components/layout/`, `layouts/`, `pages/`, `services/`, `context/`, and `hooks/`.
- **Backend (`backend/`):** Node.js + Express 4 (ES modules). Clean layered architecture: `config/` → `routes/` → `middleware/` → `controllers/` → `services/` → `repositories/` → `models/`.

## 2. Database & Storage Audit
- **SQLite (`better-sqlite3`):** `users` and `subjects` tables with foreign keys (`ON DELETE SET NULL`), unique constraints (`email`, `student_id`, `code`), parameterized queries, and transactional migrations.
- **MongoDB Atlas (`mongoose`):** `Note` schema with `subjectId` and `uploadedBy` integer links, `fileStatus` (`pending_upload`, `uploaded`, `failed`), `approvalStatus` (`pending`, `approved`, `rejected`), and text/single-field indexes.
- **File Storage (`backend/uploads/notes/`):** Private storage outside `frontend/public/`, UUID filenames, `15 MB` limit, extension + MIME validation, and path traversal protection.

## 3. Security Audit
- JWT (`HS256`) verified via `authenticateToken`, always reading current `role` and `status` from SQLite.
- `password_hash` excluded from all public user queries and API responses.
- `filePath` stripped from all public note API responses.
- Self-deactivation, self-deletion, and last-admin removal blocked.
- Subject/user deletion blocked (`409 Conflict`) when referenced by MongoDB notes.

## 4. Findings
- No critical defects, broken imports, or security vulnerabilities found.
- Frontend `oxlint` reports `0 errors` and `9` non-blocking React-hook/Fast Refresh warnings (async `setLoading` inside `useEffect`).
