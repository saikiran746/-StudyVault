import { getDatabase } from '../config/database.js'

const PUBLIC_USER_COLUMNS =
  'id, full_name, email, student_id, college_name, role, status, created_at, updated_at'

export async function createUser(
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
  const result = await db.execute({
    sql: `
      INSERT INTO users (full_name, email, student_id, college_name, password_hash, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    args: [full_name, email, student_id, college_name, password_hash, role, status],
  })

  return findUserById(Number(result.lastInsertRowid), db)
}

export async function findUserById(id, db = getDatabase()) {
  const result = await db.execute({
    sql: `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ?`,
    args: [id],
  })
  return result.rows[0] || null
}

export async function findUserByEmail(email, db = getDatabase()) {
  const result = await db.execute({
    sql: `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE email = ?`,
    args: [email],
  })
  return result.rows[0] || null
}

/**
 * Internal authentication lookup only. Never return this object directly in API responses.
 */
export async function findAuthUserByEmail(email, db = getDatabase()) {
  const result = await db.execute({
    sql: 'SELECT * FROM users WHERE email = ?',
    args: [email],
  })
  return result.rows[0] || null
}

export async function findUserByStudentId(studentId, db = getDatabase()) {
  const result = await db.execute({
    sql: `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE student_id = ?`,
    args: [studentId],
  })
  return result.rows[0] || null
}

export async function getAllUsers(db = getDatabase()) {
  const result = await db.execute(
    `SELECT ${PUBLIC_USER_COLUMNS} FROM users ORDER BY id DESC`,
  )
  return result.rows
}

export async function searchUsers(
  { q, role, status, page = 1, limit = 20 } = {},
  db = getDatabase(),
) {
  const conditions = []
  const args = []

  if (q && typeof q === 'string' && q.trim()) {
    const pattern = `%${q.trim()}%`
    conditions.push('(full_name LIKE ? OR email LIKE ? OR student_id LIKE ?)')
    args.push(pattern, pattern, pattern)
  }

  if (role && ['student', 'admin'].includes(role)) {
    conditions.push('role = ?')
    args.push(role)
  }

  if (status && ['active', 'inactive'].includes(status)) {
    conditions.push('status = ?')
    args.push(status)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1)
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20))
  const offset = (safePage - 1) * safeLimit

  const itemsResult = await db.execute({
    sql: `SELECT ${PUBLIC_USER_COLUMNS} FROM users ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
    args: [...args, safeLimit, offset],
  })

  const totalResult = await db.execute({
    sql: `SELECT COUNT(*) AS total FROM users ${whereClause}`,
    args,
  })

  const total = Number(totalResult.rows[0]?.total || 0)

  return {
    items: itemsResult.rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    },
  }
}

export async function countActiveAdmins(db = getDatabase()) {
  const result = await db.execute(
    "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND status = 'active'",
  )
  return Number(result.rows[0]?.count || 0)
}

export async function updateUser(id, updates = {}, db = getDatabase()) {
  const allowedFields = ['full_name', 'email', 'student_id', 'college_name', 'role', 'status']
  const entries = Object.entries(updates).filter(
    ([key, value]) => allowedFields.includes(key) && value !== undefined,
  )

  if (entries.length === 0) {
    return findUserById(id, db)
  }

  const setClause = entries.map(([key]) => `${key} = ?`).join(', ')
  const values = entries.map(([, value]) => value)

  await db.execute({
    sql: `UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    args: [...values, id],
  })

  return findUserById(id, db)
}

export async function deleteUser(id, db = getDatabase()) {
  const result = await db.execute({
    sql: 'DELETE FROM users WHERE id = ?',
    args: [id],
  })
  return (result.rowsAffected || 0) > 0
}
