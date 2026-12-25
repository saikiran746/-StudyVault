# StudyVault — Admin Notes Moderation API

All `/api/admin/notes*` endpoints require `authenticateToken` and `authorizeRoles('admin')`.

## Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/admin/notes` | List all notes with optional `approvalStatus`, `fileStatus`, `q`, `subjectId`, `uploadedBy`, `sort`, `order`, `page`, `limit`. |
| `GET` | `/api/admin/notes/pending` | List notes with `approvalStatus = pending` and `fileStatus = uploaded`. |
| `PATCH` | `/api/admin/notes/:id/status` | Approve (`approved`) or reject (`rejected`) a note with optional `moderationNote`. |

## Moderation Rules
- Notes cannot be approved unless `fileStatus === 'uploaded'` and file metadata is present.
- `reviewedBy` is always set from `req.user.id`, and `reviewedAt` is recorded automatically.
- Internal `filePath` is never exposed in any response.
