# StudyVault — Secure File Downloads & Stream Processing

## 1. Download Pipeline (`GET /api/notes/:id/download`)
1. `authenticateToken` verifies the JWT.
2. `prepareDownload()` validates the MongoDB `ObjectId`, checks `approvalStatus === 'approved'` and `fileStatus === 'uploaded'`, resolves `storedFileName` safely inside `NOTES_UPLOAD_DIR`, and verifies the physical file exists.
3. `streamNoteDownload()` sets security headers (`X-Content-Type-Options: nosniff`, `Cache-Control: private, no-store`, `Content-Disposition`, `Content-Type`, `Content-Length`) and pipes:
   `fs.createReadStream(filePath)` → `createByteCountTransform()` → `res` using `pipeline()` from `node:stream/promises`.
4. `downloadCount` is incremented **only** after `pipeline()` completes without error.

## 2. Stream & Buffer Utilities
- `backend/src/utils/downloadTransform.js`: `Transform` stream counting processed bytes while passing chunks through unchanged.
- `backend/src/utils/streamDemo.js`: `Buffer` creation/length inspection and `Writable` stream pipeline demonstration.
