# StudyVault — Authentication & Password Security

## 1. Registration Workflow (`POST /api/auth/register`)
1. `validateRequest` checks required fields (`full_name`, `email`, `student_id`, `college_name`, `password`, `confirm_password`), email format, and minimum password length (`8`).
2. `auth.service.js` verifies `password === confirm_password`, normalizes `email` to lowercase, and checks for duplicate `email` or `student_id` (`409 Conflict`).
3. Password is hashed with `bcryptjs` (`10` salt rounds).
4. User is stored in SQLite with `role = 'student'` and `status = 'active'`.
5. Returns `201 Created` with `{ success: true, message: "Registration successful", data: { user } }` (excluding `password_hash`).

## 2. Login Workflow (`POST /api/auth/login`)
1. `validateRequest` validates `email` and `password`.
2. `findAuthUserByEmail` retrieves the internal user record (including `password_hash`) for verification only.
3. `bcryptjs.compare` verifies the password. Invalid email or password returns a generic `401 Unauthorized` (`Invalid email or password.`).
4. Inactive accounts return `403 Forbidden`.
5. A JWT is signed with `{ sub: user.id, role: user.role }` using `JWT_SECRET` and `JWT_EXPIRES_IN`.
6. Returns `200 OK` with `{ success: true, message: "Login successful", data: { token, user } }`.

## 3. Environment Variables
- `JWT_SECRET`: Secret key used to sign JWTs (never commit real secrets).
- `JWT_EXPIRES_IN`: Token expiration duration (default `7d`).

## 4. Administrator Provisioning
Administrators cannot be created via public registration. Use the local CLI:

```powershell
cd backend
npm run admin:create
```

## 5. Testing

```powershell
cd backend
npm test
```
