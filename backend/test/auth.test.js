import assert from 'node:assert/strict'
import test from 'node:test'
import jwt from 'jsonwebtoken'
import { createDatabaseConnection } from '../src/config/database.js'
import { runMigrations } from '../src/db/migrator.js'
import {
  findAuthUserByEmail,
  updateUser,
} from '../src/repositories/user.repository.js'
import {
  createAdminAccount,
  loginUser,
  registerStudent,
} from '../src/services/auth.service.js'

const TEST_JWT_CONFIG = {
  secret: 'test-only-jwt-secret',
  expiresIn: '1h',
}

test('Authentication service: registration, login, password hashing, JWT, and admin creation', async () => {
  const db = createDatabaseConnection(':memory:')

  try {
    await runMigrations(db)

    // 1. Successful registration (even if client tries to pass role: 'admin')
    const { user: registered } = await registerStudent(
      {
        full_name: 'Aarav Patel',
        email: 'Aarav.Patel@StateUniv.edu',
        student_id: 'STU-2026-0142',
        college_name: 'State University',
        password: 'StrongPassword123',
        confirm_password: 'StrongPassword123',
        role: 'admin',
      },
      db,
    )

    assert.equal(registered.email, 'aarav.patel@stateuniv.edu')
    assert.equal(registered.role, 'student')
    assert.equal(registered.status, 'active')
    assert.equal('password_hash' in registered, false)

    // 2. Password hash stored instead of plain text
    const authRecord = await findAuthUserByEmail('aarav.patel@stateuniv.edu', db)
    assert.ok(authRecord.password_hash)
    assert.notEqual(authRecord.password_hash, 'StrongPassword123')
    assert.ok(authRecord.password_hash.startsWith('$2'))

    // 3. Duplicate email rejection
    await assert.rejects(
      () =>
        registerStudent(
          {
            full_name: 'Another Student',
            email: 'aarav.patel@stateuniv.edu',
            student_id: 'STU-9999',
            college_name: 'State University',
            password: 'StrongPassword123',
            confirm_password: 'StrongPassword123',
          },
          db,
        ),
      (err) => err.status === 409,
    )

    // 4. Duplicate student ID rejection
    await assert.rejects(
      () =>
        registerStudent(
          {
            full_name: 'Another Student',
            email: 'other@stateuniv.edu',
            student_id: 'STU-2026-0142',
            college_name: 'State University',
            password: 'StrongPassword123',
            confirm_password: 'StrongPassword123',
          },
          db,
        ),
      (err) => err.status === 409,
    )

    // 5. Password confirmation mismatch
    await assert.rejects(
      () =>
        registerStudent(
          {
            full_name: 'Mismatch',
            email: 'mismatch@stateuniv.edu',
            student_id: 'STU-5555',
            college_name: 'State University',
            password: 'StrongPassword123',
            confirm_password: 'DifferentPassword',
          },
          db,
        ),
      (err) => err.status === 400,
    )

    // 6. Successful login & JWT generation
    const loginResult = await loginUser(
      {
        email: 'aarav.patel@stateuniv.edu',
        password: 'StrongPassword123',
      },
      db,
      TEST_JWT_CONFIG,
    )
    assert.ok(loginResult.token)
    assert.equal('password_hash' in loginResult.user, false)

    const decoded = jwt.verify(loginResult.token, TEST_JWT_CONFIG.secret)
    assert.equal(decoded.sub, registered.id)
    assert.equal(decoded.role, 'student')
    assert.equal('password' in decoded, false)
    assert.equal('password_hash' in decoded, false)

    // 7. Incorrect password rejection
    await assert.rejects(
      () =>
        loginUser(
          { email: 'aarav.patel@stateuniv.edu', password: 'WrongPassword' },
          db,
          TEST_JWT_CONFIG,
        ),
      (err) => err.status === 401,
    )

    // 8. Non-existent email rejection
    await assert.rejects(
      () =>
        loginUser(
          { email: 'nobody@stateuniv.edu', password: 'StrongPassword123' },
          db,
          TEST_JWT_CONFIG,
        ),
      (err) => err.status === 401,
    )

    // 9. Inactive user login rejection
    await updateUser(registered.id, { status: 'inactive' }, db)
    await assert.rejects(
      () =>
        loginUser(
          { email: 'aarav.patel@stateuniv.edu', password: 'StrongPassword123' },
          db,
          TEST_JWT_CONFIG,
        ),
      (err) => err.status === 403,
    )

    // 10. Admin CLI account creation
    const { user: adminUser } = await createAdminAccount(
      {
        full_name: 'Site Admin',
        email: 'admin@studyvault.edu',
        password: 'AdminPassword123',
        confirm_password: 'AdminPassword123',
      },
      db,
    )
    assert.equal(adminUser.role, 'admin')
    assert.equal('password_hash' in adminUser, false)
  } finally {
    db.close()
  }
})
