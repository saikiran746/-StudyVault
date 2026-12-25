import { getDatabase } from '../config/database.js'

const PUBLIC_USER_COLUMNS =
  'id, full_name, email, student_id, college_name, role, status, created_at, updated_at'

export function createUser(
  {
    full_name,
    email,
    student_id = null,
    college_name = null,
    password_hash,
    role = 'student',
    status = 'active',
  },
  db = getDatabase(),
) {
  const statement = db.prepare(`
    INSERT INTO users (full_name, email, student_id, college_name, password_hash, role, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)

  const result = statement.run(
    full_name,
    email,
    student_id,
    college_name,
    password_hash,
    role,
    status,
  )

  return findUserById(result.lastInsertRowid, db)
}

export function findUserById(id, db = getDatabase()) {
  return (
    db.prepare(`SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ?`).get(id) || null
  )
}

export function findUserByEmail(email, db = getDatabase()) {
  return (
    db.prepare(`SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE email = ?`).get(email) || null
  )
}

/**
 * Internal authentication lookup only. Never return this object directly in API responses.
 */
export function findAuthUserByEmail(email, db = getDatabase()) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email) || null
}

export function findUserByStudentId(studentId, db = getDatabase()) {
  return (
    db
      .prepare(`SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE student_id = ?`)
      .get(studentId) || null
  )
}

export function getAllUsers(db = getDatabase()) {
  return db.prepare(`SELECT ${PUBLIC_USER_COLUMNS} FROM users ORDER BY id DESC`).all()
}

export function searchUsers({ q, role, status, page = 1, limit = 20 } = {}, db = getDatabase()) {
  const conditions = []
  const params = []

  if (q && typeof q === 'string' && q.trim()) {
    const pattern = `%${q.trim()}%`
    conditions.push('(full_name LIKE ? OR email LIKE ? OR student_id LIKE ?)')
    params.push(pattern, pattern, pattern)
  }

  if (role && ['student', 'admin'].includes(role)) {
    conditions.push('role = ?')
    params.push(role)
  }

  if (status && ['active', 'inactive'].includes(status)) {
    conditions.push('status = ?')
    params.push(status)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1)
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20))
  const offset = (safePage - 1) * safeLimit

  const items = db
    .prepare(
      `SELECT ${PUBLIC_USER_COLUMNS} FROM users ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
    )
    .all(...params, safeLimit, offset)

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM users ${whereClause}`)
    .get(...params)

  const total = totalRow?.total || 0

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
  }
}

export function countActiveAdmins(db = getDatabase()) {
  const row = db
    .prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND status = 'active'")
    .get()
  return row?.count || 0
}

export function updateUser(id, updates = {}, db = getDatabase()) {
  const allowedFields = ['full_name', 'email', 'student_id', 'college_name', 'role', 'status']
  const entries = Object.entries(updates).filter(
    ([key, value]) => allowedFields.includes(key) && value !== undefined,
  )

  if (entries.length === 0) {
    return findUserById(id, db)
  }

  const setClause = entries.map(([key]) => `${key} = ?`).join(', ')
  const values = entries.map(([, value]) => value)

  db.prepare(
    `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
  ).run(...values, id)

  return findUserById(id, db)
}

export function deleteUser(id, db = getDatabase()) {
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(id)
  return result.changes > 0
}
