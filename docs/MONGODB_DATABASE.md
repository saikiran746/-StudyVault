# StudyVault — MongoDB Database Architecture

## 1. SQLite vs MongoDB Responsibilities
- **SQLite (`better-sqlite3`):** Users, authentication, roles, and academic subjects.
- **MongoDB (`mongoose`):** Notes metadata (`Note` model) with flexible tags, text search indexes, and approval status.
- External integer IDs (`subjectId`, `uploadedBy`) link notes to SQLite records without cross-database joins.

## 2. Notes Schema (`backend/src/models/Note.js`)
- `title`: String, required, trimmed, max 150 chars
- `description`: String, required, max 1000 chars
- `subjectId`: Positive integer, required
- `uploadedBy`: Positive integer, required
- `fileName`, `storedFileName`, `filePath`, `mimeType`: Strings, required
- `fileType`: Enum (`PDF`, `DOCX`, `PPT`, `PPTX`)
- `fileSize`: Positive number, required
- `tags`: Array of trimmed strings
- `downloadCount`: Number, default `0`, min `0`
- `approvalStatus`: Enum (`pending`, `approved`, `rejected`), default `pending`
- `timestamps`: `createdAt`, `updatedAt`

## 3. Indexes
- Single-field indexes: `title`, `subjectId`, `uploadedBy`, `approvalStatus`, `createdAt`
- Text index: `{ title: 'text', description: 'text', tags: 'text' }`

## 4. Environment Variables & Health Check
- `MONGODB_URI`: MongoDB connection string (never committed).
- `MONGODB_DB_NAME`: Database name (default `studyvault`).
- `GET /api/health/mongodb`: Returns `200 OK` when connected, `503` when unavailable.
- `npm run mongo:check`: Standalone native `mongodb` driver ping check.
