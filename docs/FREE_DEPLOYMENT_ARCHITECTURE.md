# StudyVault — Free Deployment Architecture Assessment

## 1. Proposed Architecture (Option A — Recommended)
- **Frontend:** Vercel Hobby (`dist/`, `frontend/vercel.json` SPA rewrites)
- **Backend:** Render Free Web Service (`0.0.0.0:$PORT`, `render.yaml` with `plan: free` and no persistent disk)
- **Relational DB (Users & Subjects):** Turso / libSQL Free (`@libsql/client`, SQLite-compatible)
- **Document Metadata DB:** MongoDB Atlas Free M0 (`mongoose`)
- **Document Storage:** Supabase Storage Free (private bucket, 15 MB max file size)

### Option A vs Option B
- **Option A (Turso/libSQL + Supabase Storage):** Preserves SQLite SQL syntax (`AUTOINCREMENT`, `CURRENT_TIMESTAMP`, `CHECK` constraints) and existing migrations with minimal dialect changes.
- **Option B (Supabase PostgreSQL + Supabase Storage):** Requires rewriting SQLite DDL (`AUTOINCREMENT` → `SERIAL`/`IDENTITY`), `better-sqlite3` queries, and migration SQL to PostgreSQL.
- **Recommendation:** **Option A** requires the least disruption while preserving the university SQLite requirement.

---

## 2. Database Migration Plan (`better-sqlite3` → Turso/libSQL)
- **Key Change:** `better-sqlite3` is synchronous; `@libsql/client` is asynchronous (`await client.execute(...)`).
- **Affected Files:**
  - `backend/src/config/database.js` (switch between local `file:` and remote `libsql://` via `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN`).
  - `backend/src/db/migrator.js` (`await` migration queries).
  - `backend/src/repositories/user.repository.js` & `subject.repository.js` (convert repository methods to `async/await`).
  - `backend/src/services/auth.service.js`, `subject.service.js`, `adminUser.service.js`, `adminDashboard.service.js`, `note.service.js`, and `authenticateToken.js` (add `await` on repository calls).

---

## 3. File Storage Migration Plan (Local Disk → Supabase Storage)
- **Upload:** Keep Multer `memoryStorage()` (up to 15 MB) → stream/upload buffer to Supabase Storage private bucket via `@supabase/supabase-js` or S3-compatible client.
- **Download:** Stream from Supabase Storage (or S3-compatible `GetObject` stream) through `createByteCountTransform()` → HTTP `res` to preserve Node.js stream processing, or issue short-lived signed URLs.
- **Deletion:** Call `supabase.storage.from(bucket).remove([storedFileName])` on note deletion.

---

## 4. Free-Tier Limitations & Estimated Cost
- **Render Free:** Spins down after 15 minutes of inactivity (cold start ~30–50s); no persistent disk.
- **Vercel Hobby:** 100 GB bandwidth/month, non-commercial use.
- **MongoDB Atlas M0:** 512 MB storage, shared RAM/CPU.
- **Turso Free:** 5 GB storage, 500M row reads/month.
- **Supabase Storage Free:** 1 GB storage, 2 GB bandwidth/month.
- **Estimated Monthly Cost:** **\$0/month** within free-tier quotas.
