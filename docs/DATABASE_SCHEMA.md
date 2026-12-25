# StudyVault — SQLite Database Schema

## 1. Architecture & Responsibilities
StudyVault uses **SQLite** (via `better-sqlite3`) for relational metadata:
- `users`: Student and administrator accounts (without exposing `password_hash`).
- `subjects`: Academic courses and semester catalog, linked to `users.id` via `created_by`.
- `schema_migrations`: Tracks applied `.sql` migration files.

> Notes metadata and binary file storage are deferred to later milestones.

---

## 2. Tables

### `users`
| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` |
| `full_name` | `TEXT` | `NOT NULL` |
| `email` | `TEXT` | `NOT NULL UNIQUE` |
| `student_id` | `TEXT` | `UNIQUE` (required for `student`, nullable for `admin`) |
| `college_name` | `TEXT` | Required for `student`, nullable for `admin` |
| `password_hash` | `TEXT` | `NOT NULL` |
| `role` | `TEXT` | `NOT NULL CHECK (role IN ('student', 'admin'))` |
| `status` | `TEXT` | `NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive'))` |
| `created_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |

### `subjects`
| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` |
| `name` | `TEXT` | `NOT NULL` |
| `code` | `TEXT` | `NOT NULL UNIQUE` |
| `semester` | `INTEGER` | `NOT NULL CHECK (semester >= 1 AND semester <= 12)` |
| `description` | `TEXT` | Nullable |
| `created_by` | `INTEGER` | `REFERENCES users(id) ON DELETE SET NULL` |
| `created_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |
| `updated_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` |

---

## 3. Indexes
- `idx_users_email` on `users(email)`
- `idx_users_role` on `users(role)`
- `idx_subjects_code` on `subjects(code)`
- `idx_subjects_semester` on `subjects(semester)`
- `idx_subjects_created_by` on `subjects(created_by)`

---

## 4. Example Parameterized Queries & JOIN

```sql
-- Insert subject
INSERT INTO subjects (name, code, semester, description, created_by)
VALUES (?, ?, ?, ?, ?);

-- LEFT JOIN subjects with creator
SELECT subjects.*, users.full_name AS creator_name, users.email AS creator_email
FROM subjects
LEFT JOIN users ON subjects.created_by = users.id
ORDER BY subjects.semester ASC, subjects.name ASC;
```

---

## 5. Migration & Seed Commands

```powershell
cd backend
npm run db:migrate
npm run db:seed
npm run db:check
npm test
```
