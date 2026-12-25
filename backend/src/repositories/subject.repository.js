import { getDatabase } from '../config/database.js'

export function createSubject(
  { name, code, semester, description = null, created_by = null },
  db = getDatabase(),
) {
  const statement = db.prepare(`
    INSERT INTO subjects (name, code, semester, description, created_by)
    VALUES (?, ?, ?, ?, ?)
  `)

  const result = statement.run(name, code, semester, description, created_by)
  return getSubjectById(result.lastInsertRowid, db)
}

export function getSubjectById(id, db = getDatabase()) {
  return db.prepare('SELECT * FROM subjects WHERE id = ?').get(id) || null
}

export function getSubjectByCode(code, db = getDatabase()) {
  return db.prepare('SELECT * FROM subjects WHERE LOWER(code) = LOWER(?)').get(code) || null
}

export function searchSubjects({ q, semester, page = 1, limit = 20 } = {}, db = getDatabase()) {
  const conditions = []
  const params = []

  if (q && typeof q === 'string' && q.trim()) {
    const pattern = `%${q.trim()}%`
    conditions.push('(name LIKE ? OR code LIKE ?)')
    params.push(pattern, pattern)
  }

  if (semester !== undefined && semester !== '') {
    const sem = Number(semester)
    if (Number.isInteger(sem) && sem > 0) {
      conditions.push('semester = ?')
      params.push(sem)
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1)
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 20))
  const offset = (safePage - 1) * safeLimit

  const items = db
    .prepare(
      `SELECT * FROM subjects ${whereClause} ORDER BY semester ASC, name ASC LIMIT ? OFFSET ?`,
    )
    .all(...params, safeLimit, offset)

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM subjects ${whereClause}`)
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

export function getAllSubjects(db = getDatabase()) {
  return db.prepare('SELECT * FROM subjects ORDER BY semester ASC, name ASC').all()
}

export function updateSubject(id, updates = {}, db = getDatabase()) {
  const allowedFields = ['name', 'code', 'semester', 'description', 'created_by']
  const entries = Object.entries(updates).filter(
    ([key, value]) => allowedFields.includes(key) && value !== undefined,
  )

  if (entries.length === 0) {
    return getSubjectById(id, db)
  }

  const setClause = entries.map(([key]) => `${key} = ?`).join(', ')
  const values = entries.map(([, value]) => value)

  db.prepare(
    `UPDATE subjects SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
  ).run(...values, id)

  return getSubjectById(id, db)
}

export function deleteSubject(id, db = getDatabase()) {
  const result = db.prepare('DELETE FROM subjects WHERE id = ?').run(id)
  return result.changes > 0
}

export function getSubjectsWithCreator(db = getDatabase()) {
  return db
    .prepare(`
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
    .all()
}
