# StudyVault — User & Subject Management APIs

## 1. Subject Management (`/api/subjects`)
- `GET /api/subjects`: Authenticated (Student/Admin). Supports `q`, `semester`, `page`, `limit`.
- `GET /api/subjects/:id`: Authenticated.
- `POST /api/subjects`: Admin only. Validates `name`, `code`, `semester`, `description`; prevents duplicate `code` (`409`).
- `PUT /api/subjects/:id`: Admin only. Allowlisted updates.
- `DELETE /api/subjects/:id`: Admin only. Blocks deletion (`409`) if referenced by MongoDB notes.

## 2. User Management (`/api/admin/users`)
- `GET /api/admin/users`: Admin only. Supports `q`, `role`, `status`, `page`, `limit`. Never returns `password_hash`.
- `GET /api/admin/users/:id`: Admin only.
- `PATCH /api/admin/users/:id/status`: Admin only. Prevents self-deactivation and deactivating the last active admin.
- `DELETE /api/admin/users/:id`: Admin only. Prevents self-deletion, deleting the last active admin, and deleting users who own notes (`409`).

## 3. Admin Dashboard (`/api/admin/dashboard`)
- `GET /api/admin/dashboard`: Admin only. Aggregates live SQLite user counts and MongoDB note/download statistics.
