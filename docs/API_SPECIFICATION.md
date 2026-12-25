# StudyVault — REST API Specification

## 1. API Conventions

- **REST Principles:** Resource-oriented URLs (`/api/notes`, `/api/subjects`), stateless JSON requests/responses, and standard HTTP verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- **Status Codes:** `200 OK`, `201 Created`, `400 Bad Request` (validation), `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `500 Internal Server Error`, `501 Not Implemented` (reserved routes).
- **Pagination:** `?page=1&limit=12`
- **Search & Filtering:** `?search=keyword&subject=id&fileType=PDF&sort=newest`
- **Success Response:**
  ```json
  { "success": true, "message": "Request completed successfully", "data": {} }
  ```
- **Error Response:**
  ```json
  { "success": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "email is required" }] }
  ```

---

## 2. Planned Endpoints

### 2.1 Authentication (`/api/auth`)
| Method | Endpoint | Purpose | Auth / Role |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a new student account (`fullName`, `email`, `studentId`, `collegeName`, `password`) | Public |
| `POST` | `/api/auth/login` | Authenticate user and issue session/token (`email`, `password`) | Public |
| `POST` | `/api/auth/logout` | Invalidate current session | Authenticated |
| `GET` | `/api/auth/me` | Get current authenticated user profile | Authenticated |

### 2.2 Users (`/api/users`)
| Method | Endpoint | Purpose | Auth / Role |
| --- | --- | --- | --- |
| `GET` | `/api/users/profile` | Get own profile details | Student / Admin |
| `PATCH` | `/api/users/profile` | Update own profile details | Student / Admin |

### 2.3 Subjects (`/api/subjects`)
| Method | Endpoint | Purpose | Auth / Role |
| --- | --- | --- | --- |
| `GET` | `/api/subjects` | List subjects (optional `?semester=`) | Public / Authenticated |
| `POST` | `/api/subjects` | Create a subject (`name`, `code`, `semester`, `description`) | Admin |
| `PATCH` | `/api/subjects/:id` | Update a subject | Admin |
| `DELETE` | `/api/subjects/:id` | Delete a subject | Admin |

### 2.4 Notes (`/api/notes`)
| Method | Endpoint | Purpose | Auth / Role |
| --- | --- | --- | --- |
| `GET` | `/api/notes` | List approved notes (`?search=&subject=&fileType=&sort=&page=&limit=`) | Public / Authenticated |
| `GET` | `/api/notes/:id` | Get single note details | Public / Authenticated |
| `POST` | `/api/notes` | Upload note metadata & file (`title`, `description`, `subjectId`, `semester`, `tags`) | Student |
| `PATCH` | `/api/notes/:id` | Update own note metadata | Student (owner) |
| `DELETE` | `/api/notes/:id` | Delete own note | Student (owner) / Admin |
| `GET` | `/api/notes/:id/download` | Download note file & increment counter | Authenticated |

### 2.5 Administration (`/api/admin`)
| Method | Endpoint | Purpose | Auth / Role |
| --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | Platform overview metrics | Admin |
| `GET` | `/api/admin/users` | List/filter all students (`?search=&status=`) | Admin |
| `PATCH` | `/api/admin/users/:id/status` | Activate or deactivate student (`status`) | Admin |
| `GET` | `/api/admin/notes` | List all notes for moderation (`?status=&subject=&search=`) | Admin |
| `PATCH` | `/api/admin/notes/:id/status` | Approve or reject note (`status`: `Approved` \| `Rejected`) | Admin |
