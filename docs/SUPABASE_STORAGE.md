# StudyVault — Supabase Storage Integration

## 1. Configuration (`backend/.env`)
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_SECRET_KEY`: Supabase secret key (server-side only, never exposed to frontend)
- `SUPABASE_BUCKET`: Private bucket name (`studyvault-notes`)

## 2. Upload & Download Workflow
- **Upload (`POST /api/notes/:id/file`):** Multer `memoryStorage` validates extension (`PDF`, `DOCX`, `PPT`, `PPTX`), MIME type, and `15 MB` limit, then `uploadBufferToSupabase` stores the object at `notes/{userId}/{noteId}/{uuid}.{ext}`.
- **Download (`GET /api/notes/:id/download`):** Verifies JWT, `approvalStatus === 'approved'`, and `fileStatus === 'uploaded'`, streams the buffer from Supabase through `createByteCountTransform()` → HTTP `res`, and increments `downloadCount` only on completion.
- **Deletion (`DELETE /api/notes/:id`):** Deletes the associated Supabase object via `deleteObjectFromSupabase` before removing the MongoDB note record.
