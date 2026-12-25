# StudyVault — Authorization & Middleware

## 1. JWT Verification (`authenticateToken.js`)
- Reads the `Authorization: Bearer <token>` header.
- Verifies the token signature and expiration using `JWT_SECRET` and restricts the algorithm to `HS256`.
- Extracts `sub` (user ID) and queries SQLite (`findUserById`) to verify the user still exists and `status === 'active'`.
- Attaches the safe user object (excluding `password_hash`, using the current database `role`) to `req.user`.

## 2. Role-Based Access Control (`authorizeRoles.js`)
- `authorizeRoles(...allowedRoles)` checks `req.user.role` against the permitted roles.
- Returns `403 Forbidden` (`{ success: false, message: "You do not have permission" }`) if unauthorized.

## 3. HTTP `401` vs `403`
- **`401 Unauthorized`:** Missing, malformed, invalid, or expired token, or deleted/inactive user.
- **`403 Forbidden`:** Valid authenticated user whose database role lacks permission for the requested resource.

## 4. Protected Routes
- `GET /api/auth/me`: `authenticateToken`
- `/api/admin/*`: `authenticateToken` + `authorizeRoles('admin')`
- `/api/users/*`: `authenticateToken`
- `/api/subjects/*`: `GET` requires `authenticateToken`; write methods require `authenticateToken` + `authorizeRoles('admin')`
