# StudyVault — Notes CRUD API

All `/api/notes` endpoints require `Authorization: Bearer <token>`.

## Endpoints

| Method | Endpoint | Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/notes` | Student | Create note metadata (`title`, `description`, `subjectId`, `tags`). Validates `subjectId` in SQLite. Sets `approvalStatus = pending`, `fileStatus = pending_upload`, `downloadCount = 0`. |
| `GET` | `/api/notes` | Authenticated | List approved & uploaded notes. Supports `q`, `subjectId`, `fileType`, `sort` (`createdAt`, `title`, `downloadCount`), `order` (`asc`, `desc`), `page`, `limit`. |
| `GET` | `/api/notes/my` | Authenticated | List authenticated user's own notes (pending, approved, rejected). |
| `GET` | `/api/notes/:id` | Authenticated | View note details (approved+uploaded, owner, or admin). |
| `PUT` | `/api/notes/:id` | Owner / Admin | Update allowlisted fields (`title`, `description`, `subjectId`, `tags`). |
| `DELETE` | `/api/notes/:id` | Owner / Admin | Delete note metadata. |

## Security
- `uploadedBy` is always derived from `req.user.id`.
- `filePath` is stripped from all public API responses.
- MongoDB `ObjectId` format is validated before querying.
