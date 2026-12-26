import assert from 'node:assert/strict'
import test from 'node:test'
import jwt from 'jsonwebtoken'
import { createDatabaseConnection } from '../src/config/database.js'
import { getMe } from '../src/controllers/auth.controller.js'
import { runMigrations } from '../src/db/migrator.js'
import { createAuthenticateToken } from '../src/middleware/authenticateToken.js'
import { authorizeRoles } from '../src/middleware/authorizeRoles.js'
import { deleteUser, updateUser } from '../src/repositories/user.repository.js'
import { createAdminAccount, registerStudent } from '../src/services/auth.service.js'

const TEST_SECRET = 'test-middleware-secret'

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      return this
    },
  }
}

function runMiddleware(mw, req) {
  return new Promise((resolve) => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code
        return this
      },
      json(payload) {
        this.body = payload
        resolve({ nextCalled: false, res: this })
        return this
      },
    }

    Promise.resolve(
      mw(req, res, () => {
        resolve({ nextCalled: true, res })
      }),
    ).catch((err) => resolve({ nextCalled: false, res, err }))
  })
}

test('JWT authentication and role-based authorization middleware', async () => {
  const db = createDatabaseConnection(':memory:')

  try {
    await runMigrations(db)
    const authMw = createAuthenticateToken({ getDb: () => db, secret: TEST_SECRET })
    const adminOnly = authorizeRoles('admin')

    const { user: student } = await registerStudent(
      {
        full_name: 'Student One',
        email: 'student1@stateuniv.edu',
        student_id: 'STU-101',
        college_name: 'State University',
        password: 'Password123',
        confirm_password: 'Password123',
      },
      db,
    )

    const { user: admin } = await createAdminAccount(
      {
        full_name: 'Admin One',
        email: 'admin1@studyvault.edu',
        password: 'Password123',
        confirm_password: 'Password123',
      },
      db,
    )

    const studentToken = jwt.sign({ sub: student.id, role: 'student' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '1h',
    })
    const adminToken = jwt.sign({ sub: admin.id, role: 'admin' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '1h',
    })
    const expiredToken = jwt.sign({ sub: student.id, role: 'student' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '-1s',
    })
    const wrongSigToken = jwt.sign({ sub: student.id, role: 'student' }, 'wrong-secret', {
      algorithm: 'HS256',
      expiresIn: '1h',
    })

    // 1. Missing token
    const missing = await runMiddleware(authMw, { headers: {} })
    assert.equal(missing.nextCalled, false)
    assert.equal(missing.res.statusCode, 401)
    assert.equal(missing.res.body.message, 'Authentication required')

    // 2. Malformed token
    const malformed = await runMiddleware(authMw, { headers: { authorization: 'Token abc' } })
    assert.equal(malformed.res.statusCode, 401)

    // 3. Invalid signature
    const badSig = await runMiddleware(authMw, {
      headers: { authorization: `Bearer ${wrongSigToken}` },
    })
    assert.equal(badSig.res.statusCode, 401)
    assert.equal(badSig.res.body.message, 'Invalid or expired token')

    // 4. Expired token
    const expired = await runMiddleware(authMw, {
      headers: { authorization: `Bearer ${expiredToken}` },
    })
    assert.equal(expired.res.statusCode, 401)

    // 5. Valid student token & GET /api/auth/me
    const studentReq = { headers: { authorization: `Bearer ${studentToken}` } }
    const validStudent = await runMiddleware(authMw, studentReq)
    assert.equal(validStudent.nextCalled, true)
    assert.equal(studentReq.user.role, 'student')
    assert.equal('password_hash' in studentReq.user, false)

    const meRes = createMockRes()
    getMe(studentReq, meRes)
    assert.equal(meRes.statusCode, 200)
    assert.equal(meRes.body.data.user.email, 'student1@stateuniv.edu')
    assert.equal('password_hash' in meRes.body.data.user, false)

    // 6. Student accessing admin endpoint -> 403
    const studentAdminCheck = await runMiddleware(adminOnly, studentReq)
    assert.equal(studentAdminCheck.nextCalled, false)
    assert.equal(studentAdminCheck.res.statusCode, 403)
    assert.equal(studentAdminCheck.res.body.message, 'You do not have permission')

    // 7. Valid admin token accessing admin endpoint -> allowed
    const adminReq = { headers: { authorization: `Bearer ${adminToken}` } }
    const validAdmin = await runMiddleware(authMw, adminReq)
    assert.equal(validAdmin.nextCalled, true)
    const adminCheck = await runMiddleware(adminOnly, adminReq)
    assert.equal(adminCheck.nextCalled, true)

    // 8. Role changed in DB after token issue -> DB role wins
    const forgedRoleToken = jwt.sign({ sub: student.id, role: 'admin' }, TEST_SECRET, {
      algorithm: 'HS256',
      expiresIn: '1h',
    })
    const forgedReq = { headers: { authorization: `Bearer ${forgedRoleToken}` } }
    await runMiddleware(authMw, forgedReq)
    assert.equal(forgedReq.user.role, 'student')

    // 9. Inactive account rejected
    await updateUser(student.id, { status: 'inactive' }, db)
    const inactive = await runMiddleware(authMw, {
      headers: { authorization: `Bearer ${studentToken}` },
    })
    assert.equal(inactive.res.statusCode, 401)

    // 10. Deleted user rejected
    await deleteUser(student.id, db)
    const deleted = await runMiddleware(authMw, {
      headers: { authorization: `Bearer ${studentToken}` },
    })
    assert.equal(deleted.res.statusCode, 401)
  } finally {
    db.close()
  }
})
