# StudyVault — Turso / libSQL Migration Guide

## 1. Architecture
- **Local Mode (`DATABASE_MODE=local`):** Uses `@libsql/client` with `file:<SQLITE_DB_PATH>` (default `data/studyvault.db`), preserving local SQLite development.
- **Production Mode (`DATABASE_MODE=turso`):** Uses `@libsql/client` with `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.

## 2. Code Changes
- Converted synchronous `better-sqlite3` calls to asynchronous `await db.execute({ sql, args })` in `database.js`, `migrator.js`, `user.repository.js`, `subject.repository.js`, and all service/middleware callers.
- Preserved `users` and `subjects` schemas, foreign keys (`ON DELETE SET NULL`), `UNIQUE`/`CHECK` constraints, indexes, and `schema_migrations` tracking.

## 3. Data Migration & Rollback
- Backup local `backend/data/studyvault.db` before any remote migration.
- Use `turso db shell <db-name> < dump.sql` (only with explicit approval) to import non-sensitive schema/subjects.
- Rollback: switch `DATABASE_MODE=local` or checkout `main`.

## 4. Remote Schema Migration Verification (Milestone 5.4.2)
- **Applied Migration:** `001_initial_schema.sql` (idempotency verified on re-run).
- **Tables Created:** `users`, `subjects`, `schema_migrations`.
- **Indexes:** `idx_users_email`, `idx_users_role`, `idx_subjects_code`, `idx_subjects_semester`, `idx_subjects_created_by`.
- **Foreign Keys:** `subjects.created_by -> users.id` (`ON DELETE SET NULL`).

## 5. Production Initialization Assessment (Milestone 5.4.3)
- **Local SQLite Counts:** `0` users (`0` admins, `0` students), `4` subjects, migrations: `001_initial_schema.sql`.
- **Remote Turso Counts:** `0` users (`0` admins, `0` students), `0` subjects, migrations: `001_initial_schema.sql`.
- **Recommendation:** No user migration needed. Run `npm run db:seed` (idempotent) for subjects and `npm run admin:create` interactively for the initial administrator account when ready.
