import { getDatabase } from '../config/database.js'

export async function createSubject(
  { name, code, semester, description = null, created_by = null },
  db = getDatabase(),
) {
  const result = await db.execute({
    sql: `
      INSERT INTO subjects (name, code, semester, description, created_by)
      VALUES (?, ?, ?, ?, ?)
    `,
    args: [name, code, semester, description, created_by],
  })

  return getSubjectById(Number(result.lastInsertRowid), db)
}

export async function getSubjectById(id, db = getDatabase()) {
  const result = await db.execute({
    sql: 'SELECT * FROM subjects WHERE id = ?',
    args: [id],
  })
  return result.rows[0] || null
}

export async function getSubjectByCode(code, db = getDatabase()) {
  const result = await db.execute({
    sql: 'SELECT * FROM subjects WHERE LOWER(code) = LOWER(?)',
    args: [code],
  })
  return result.rows[0] || null
}

export async function getAllSubjects(db = getDatabase()) {
  const result = await db.execute('SELECT * FROM subjects ORDER BY semester ASC, name ASC')
  return result.rows
}

export async function searchSubjects(
  { q, semester, page = 1, limit = 20 } = {},
  db = getDatabase(),
) {
  const conditions = []
  const args = []

  if (q && typeof q === 'string' && q.trim()) {
    const pattern = `%${q.trim()}%`
    conditions.push('(name LIKE ? OR code LIKE ?)')
    args.push(pattern, pattern)
  }

  if (semester !== undefined && semester !== '') {
    const sem = Number(semester)
    if (Number.isInteger(sem) && sem > 0) {
      conditions.push('semester = ?')
      args.push(sem)
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1)
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20))
  const offset = (safePage - 1) * safeLimit

  const itemsResult = await db.execute({
    sql: `SELECT * FROM subjects ${whereClause} ORDER BY semester ASC, name ASC LIMIT ? OFFSET ?`,
    args: [...args, safeLimit, offset],
  })

  const totalResult = await db.execute({
    sql: `SELECT COUNT(*) AS total FROM subjects ${whereClause}`,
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

export async function updateSubject(id, updates = {}, db = getDatabase()) {
  const allowedFields = ['name', 'code', 'semester', 'description', 'created_by']
  const entries = Object.entries(updates).filter(
    ([key, value]) => allowedFields.includes(key) && value !== undefined,
  )

  if (entries.length === 0) {
    return getSubjectById(id, db)
  }

  const setClause = entries.map(([key]) => `${key} = ?`).join(', ')
  const values = entries.map(([, value]) => value)

  await db.execute({
    sql: `UPDATE subjects SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    args: [...values, id],
  })

  return getSubjectById(id, db)
}

export async function deleteSubject(id, db = getDatabase()) {
  const result = await db.execute({
    sql: 'DELETE FROM subjects WHERE id = ?',
    args: [id],
  })
  return (result.rowsAffected || 0) > 0
}

export async function getSubjectsWithCreator(db = getDatabase()) {
  const result = await db.execute(`
    SELECT
      subjects.id,
      subjects.name,
      subjects.code,
      subjects.semester,
      subjects.description,
      subjects.created_by,
      subjects.created_at,
      subjects.updated_at,
      users.full_name AS creator_name,
      users.email AS creator_email
    FROM subjects
    LEFT JOIN users ON subjects.created_by = users.id
    ORDER BY subjects.semester ASC, subjects.name ASC
  `)
  return result.rows
}
