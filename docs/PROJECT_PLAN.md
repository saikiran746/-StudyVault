# StudyVault — Project Plan

> **Project type:** Full-stack web application  
> **Domain:** Education Technology  
> **Current status:** Milestone 1 — Foundation complete. Milestone 2 has not started.

## 1. Project Introduction

StudyVault is a student notes and study material management system. It gives students a single web workspace to upload, organize, search, share and download academic materials such as lecture notes, presentations, readings, assignments and revision summaries.

Students often collect learning resources from several places over a semester. StudyVault brings those materials together in a structured personal vault so that finding the right notes before a lecture or exam takes seconds instead of a search through downloads, chats and emails.

This document describes the full product vision and delivery plan. Only the Milestone 1 foundation is implemented at this stage.

## 2. Problem Statement

Students face recurring friction when managing course materials:

- **Scattered files:** Notes arrive through learning management systems, messaging apps, email, shared drives and personal devices.
- **Poor naming and duplication:** Files such as `final_notes_v2.pdf` are hard to identify, and multiple copies waste time and storage.
- **Slow retrieval:** Finding one formula, slide deck or reading during revision can mean searching several apps.
- **Fragmented sharing:** Sharing a note with a classmate usually means sending a file that is then copied, renamed and lost.
- **No course-level structure:** Materials are rarely grouped consistently by semester, subject and topic.
- **Limited ownership awareness:** Students lose track of who uploaded a file, which version is current, or where a shared copy came from.

A simple, reliable and education-focused workspace is needed to solve these problems without adding another complicated tool to a student's routine.

## 3. Proposed Solution

StudyVault will be a full-stack web application with a calm, modern interface and a modular API:

1. Students create an account and receive a personal vault.
2. They organize materials into course and subject collections.
3. They upload notes and documents, attach useful details and tags, and search across their library.
4. They download files whenever needed and share selected notes or collections with classmates through controlled permissions.
5. They return each semester to a workspace that stays organized as their courses change.

The product is delivered in milestones so that each layer is reviewed before the next is added. Milestone 1 establishes the landing page, project architecture and a tested frontend-to-backend connection.

## 4. Project Objectives

- **Centralize academic materials:** Provide one trusted place for notes and study resources across courses.
- **Save time:** Make uploading, organizing and retrieving materials quick and predictable.
- **Encourage collaboration:** Let students share selected materials safely with classmates.
- **Keep the experience simple:** Use clear navigation, readable typography and responsive layouts on every screen size.
- **Build on a maintainable foundation:** Keep frontend and backend code modular, beginner-friendly and easy to extend.
- **Design for security from the start:** Use environment-based configuration, restricted CORS, validated inputs and a clear path to secure authentication and authorization.
- **Support reliable delivery:** Verify each milestone with automated checks, API tests and manual end-to-end verification.

## 5. Planned Features

| Feature | Description | Planned milestone |
| --- | --- | --- |
| Responsive landing page | Presents StudyVault, its purpose, planned features, roadmap and calls to action. | Milestone 1 — **done** |
| Backend health check | `GET /api/health` verifies the API is running; the landing page displays Connected or Disconnected. | Milestone 1 — **done** |
| Student accounts | Registration, login, logout and secure session handling. | Milestone 2 |
| Personal vault | A per-student space with profile details and current semester setup. | Milestone 2 |
| Upload and organize materials | Upload files, add titles and descriptions, and group them by course, subject and topic. | Milestone 3 |
| Search and filters | Find materials by keyword, course, subject, file type and date. | Milestone 3 |
| Download materials | Download individual files or collections for offline study. | Milestone 3 |
| Sharing and permissions | Share a note or collection with selected students and control access. | Milestone 3 |
| Quality, accessibility and release | Security review, performance tuning, test coverage and deployment readiness. | Milestone 4 |

Features planned for Milestones 2–4 are not implemented in the current release.

## 6. Technology Stack

### Frontend

| Technology | Role |
| --- | --- |
| React 19 | Component-based user interface |
| Vite 8 | Development server and production build tooling |
| JavaScript (JSX) | Application language; no TypeScript |
| Tailwind CSS 3.4 | Utility-first styling, responsive layouts and design tokens |
| React Router 7 | Client-side routing (`/`, `/notes` preview and 404 handling) |
| Axios | HTTP client used to call the backend API |
| Inter variable font | Consistent, readable typography |

### Backend

| Technology | Role |
| --- | --- |
| Node.js | JavaScript runtime for the API |
| Express 4 | HTTP server, routing and middleware |
| JavaScript (ES modules) | Application language; no TypeScript |
| dotenv | Loads environment variables from `.env` |
| cors | Restricts browser requests to configured frontend origins |
| Node `--watch` | Built-in development restart on file changes |

### Data and storage

No database or file storage service is connected in Milestone 1. The database engine and file storage approach will be confirmed before Milestone 2 implementation. The architecture keeps those decisions behind backend services so the API layer remains stable.

### Engineering tools

- npm for dependency management and scripts.
- oxlint for frontend static analysis.
- npm audit for dependency vulnerability checks.
- Node's built-in test runner and API integration tests are candidates for Milestone 2 onward.

## 7. Proposed Architecture

### High-level architecture

```text
┌──────────────────────────────────────────────┐
│ Browser                                      │
│ React + Vite + Tailwind CSS + React Router   │
│                                              │
│ Pages → Components → Hooks → Services        │
└───────────────────────┬──────────────────────┘
                        │ Axios · JSON over HTTP
                        │ GET /api/health
                        ▼
┌──────────────────────────────────────────────┐
│ Express API                                  │
│ CORS → JSON parser → Routes → Controllers    │
│                         → Services           │
│                         → Middleware (404,    │
│                           error handling)    │
└───────────────────────┬──────────────────────┘
                        │ Future milestones only
                        ▼
┌──────────────────────────────────────────────┐
│ Database (metadata) + File storage (uploads) │
│ Not implemented in Milestone 1               │
└──────────────────────────────────────────────┘
```

### Frontend layers

| Folder | Responsibility |
| --- | --- |
| `src/pages/` | Route-level views such as the landing page, notes preview and 404 page |
| `src/layouts/` | Shared page shell with navbar, main content, footer and skip link |
| `src/components/` | Reusable presentation pieces (navbar, footer, backend status, preview, icon) |
| `src/services/` | Axios instance and API functions; the only layer that makes HTTP requests |
| `src/hooks/` | Reusable stateful logic such as `useBackendHealth` |
| `src/context/` | Reserved for shared state when the product requires it |
| `src/assets/` | Reserved for local images and static assets |

### Backend layers

| Folder | Responsibility |
| --- | --- |
| `src/config/` | Environment loading and CORS configuration |
| `src/routes/` | URL mapping only; mounts `/api/health` and future resource routes |
| `src/controllers/` | Reads the request and chooses the HTTP response |
| `src/services/` | Business logic and response composition; future database and storage access |
| `src/middleware/` | Cross-cutting concerns such as 404 responses and centralized error handling |
| `src/models/` | Reserved for data models once the database is approved and added |
| `src/utils/` | Reserved for small shared backend helpers |

### Request flow for the health check

1. The landing page mounts and `useBackendHealth` requests `GET /api/health` through the Axios service.
2. Express applies CORS and parses the request.
3. `/api` routes forward `/health` to the health router, controller and service.
4. The controller returns `200` with `{ success, message, status }`.
5. The hook validates `success === true` and `status === "OK"` and displays **Connected**. Network, timeout, CORS or payload failures display **Disconnected** with a retry button.

### Configuration and security choices

- All backend runtime configuration is read from environment variables with safe local defaults; no secrets are committed.
- CORS allows only the origins listed in `CLIENT_ORIGIN`.
- The Express `x-powered-by` header is disabled.
- API errors return a consistent JSON shape with `success: false` and a safe message.
- Frontend environment variables contain no secrets; only `VITE_`-prefixed values are exposed to the browser.

## 8. Database Responsibilities

A database is **not** installed, connected or modeled in Milestone 1. Once approved, the database layer will own persistent metadata and enforce relationships and integrity. Large file contents should live in file storage, while the database stores searchable metadata and references.

| Entity (planned) | Responsibilities |
| --- | --- |
| Users | Student identity, display name, email, hashed password, timestamps and account status |
| Courses / Subjects | Course and subject records owned by a student, including semester, code, title and color or icon preferences |
| Materials | Note or resource metadata: title, description, type, subject reference, tags, owner, timestamps and storage key |
| Files | Storage location, original filename, MIME type, size, checksum and version information for an uploaded material |
| Tags | Optional reusable labels that make revision topics easier to filter |
| Shares | Target student or public link, material or collection reference, permission level, expiry and revocation status |
| Activity (optional) | Recent uploads, downloads and shares for a future dashboard |

Planned data rules:

- Store password hashes only, never plain-text passwords.
- Enforce ownership on every read and write in the API service layer.
- Keep binary file contents out of relational/document rows; store file references or object keys.
- Use migrations or schema versioning once the database engine is selected.
- Add indexes for owner, course, subject and search fields based on real query patterns.
- Prefer soft deletion or a recoverable trash flow for study materials if product testing shows a need.

The database engine selection, schema, migrations and connection setup are deliberately deferred to Milestone 2.

## 9. Development Milestones

### Milestone 1 — Foundation (complete)

**Scope**

- Initialize the React frontend with Vite and JavaScript.
- Configure Tailwind CSS, React Router and Axios.
- Build the responsive StudyVault landing page with navbar, hero, description, calls to action and backend connection status.
- Initialize the Node.js + Express backend with dotenv and CORS.
- Create the modular backend structure (config, routes, controllers, services, middleware, reserved models/utils).
- Implement and verify `GET /api/health`.
- Document environment variables, setup steps, architecture, database responsibilities and team structure.

**Exit criteria**

- Dependencies install cleanly and audits report no known vulnerabilities.
- Frontend lint and production build pass.
- Backend starts locally and returns the exact health payload.
- The landing page shows **Connected** when the API is running and **Disconnected** when it is unavailable.
- No database, authentication, upload or CRUD code is present.

### Milestone 2 — Accounts and vaults (not started)

- Confirm and configure the database and persistence approach.
- Design user and course data models with migrations.
- Implement registration, login, logout and secure password hashing.
- Introduce authenticated API middleware and protected frontend routes.
- Create the personal vault dashboard and semester/course setup.

### Milestone 3 — Notes, search and sharing (not started)

- Implement file upload and storage integration with validation and size limits.
- Create material metadata, course collections and tags.
- Build search, filters and sorting.
- Add downloads and controlled sharing with permissions.
- Replace the notes preview page with the working library.

### Milestone 4 — Quality and release (not started)

- Expand automated unit, integration and end-to-end tests.
- Complete accessibility, performance and security reviews.
- Add CI checks for linting, tests, builds and dependency audits.
- Finalize deployment, monitoring, backup and rollback documentation.
- Prepare the release candidate and user guide.

This submission intentionally stops after Milestone 1.

## 10. Four-Member Team Structure

| Member | Proposed role | Primary responsibilities |
| --- | --- | --- |
| Member 1 | **Frontend & UX Lead** | React pages and components, Tailwind design system, responsive behavior, accessibility, routing and API integration on the client. |
| Member 2 | **Backend & API Lead** | Express modules, API contract, routes/controllers/services, validation, error handling, environment configuration, authentication and authorization in later milestones. |
| Member 3 | **Data & Search Lead** | Database design and integration, models and migrations, material metadata, search and filtering, file-storage integration, backup planning. |
| Member 4 | **QA, Security & DevOps Lead** | Test strategy and test automation, API and UI verification, CORS/security checks, dependency audits, CI pipeline, deployment and release documentation. |

### Collaboration model

- Every feature is planned against one shared API contract agreed by Members 1, 2 and 3, then verified by Member 4.
- Members 1 and 2 pair on frontend-backend integration points; Member 3 reviews data implications; Member 4 verifies behavior and release readiness.
- Changes are submitted for review by at least one other member before merging.
- Milestones end with a joint review against explicit exit criteria; the next milestone begins only after sign-off.
- Roles describe ownership for this project and may be adjusted by the team as work progresses.

## 11. Milestone 1 Constraints and Verification

Milestone 1 must not include SQLite, MongoDB, JWT authentication, file uploads or complete CRUD operations. The foundation is verified by:

1. Installing frontend and backend dependencies.
2. Running the frontend dev server and a production build.
3. Running the backend dev server.
4. Calling `GET /api/health` and comparing the response with the agreed payload.
5. Loading the landing page in a browser with the backend running and confirming **Connected**.
6. Stopping the backend and confirming **Disconnected** with a working retry action.
7. Creating a source archive that excludes dependencies, local `.env` files, caches and build output.

The next milestone should not begin until this foundation has been reviewed and approved.
