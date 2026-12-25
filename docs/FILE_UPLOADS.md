# StudyVault — File Uploads & Storage

## 1. Storage Architecture
- Uploaded files are stored privately in `backend/uploads/notes/` (outside `frontend/public/` and excluded from Git).
- `backend/src/config/storage.js` manages directory creation (`ensureUploadDir`), safe path resolution (`resolveSafeUploadPath`), existence checks (`fileExists`), stats (`getFileStats`), and safe deletion (`deleteUploadedFile`).

## 2. Multer Configuration (`backend/src/middleware/upload.js`)
- Uses `multer.diskStorage` with `crypto.randomUUID()` + validated lowercase extension.
- Allowed formats: `PDF`, `DOCX`, `PPT`, `PPTX` (validated by both extension and MIME type).
- Maximum file size: `15 MB`.

## 3. Endpoint
- `POST /api/notes/:id/file` (Student owner only): attaches a file to an existing note, sets `fileStatus = uploaded`, keeps `approvalStatus = pending`, and rejects duplicate uploads (`409 Conflict`).
- Internal `filePath` is never returned in public API responses.
