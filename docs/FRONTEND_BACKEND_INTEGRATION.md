# StudyVault — Frontend & Backend Integration

## 1. API Services (`frontend/src/services/`)
- `api.js`: Axios instance configured with `VITE_API_BASE_URL`, `Authorization: Bearer <token>` request interceptor (reading from `sessionStorage`), and `401` unauthorized event dispatch.
- `auth.service.js`: `registerUser`, `loginUser`, `fetchCurrentUser`.
- `notes.service.js`: `getApprovedNotes`, `getMyNotes`, `getNoteById`, `createNote`, `uploadNoteFile`, `updateNote`, `deleteNote`, `downloadNoteFile`.
- `admin.service.js`: `getAdminNotes`, `getPendingAdminNotes`, `moderateNoteStatus`.
- `subjects.service.js`: `getSubjects`.

## 2. Authentication & Route Protection
- `AuthContext.jsx` manages `user`, `token`, `loading`, `login`, `register`, and `logout`.
- `ProtectedRoute.jsx` guards `/student/*` (`student`, `admin`) and `/admin/*` (`admin`).

## 3. Remaining Missing Backend APIs
- `GET /api/subjects`, `POST /api/subjects`, `PATCH /api/subjects/:id`, `DELETE /api/subjects/:id` (currently `501 Not Implemented`).
- `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`, `GET /api/users/profile` (currently `501 Not Implemented`).
