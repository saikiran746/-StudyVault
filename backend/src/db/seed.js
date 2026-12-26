import { closeDatabase, getDatabase } from '../config/database.js'
import { runMigrations } from './migrator.js'

const SAMPLE_SUBJECTS = [
  {
    name: 'Computer Science',
    code: 'CS-301',
    semester: 4,
    description: 'Algorithms, data structures, and computational complexity.',
  },
  {
    name: 'Mathematics',
    code: 'MATH-204',
    semester: 3,
    description: 'Linear algebra, vector spaces, and differential equations.',
  },
  {
    name: 'Database Systems',
    code: 'DB-310',
    semester: 4,
    description: 'Relational modeling, SQL optimization, and normalization.',
  },
  {
    name: 'Physics',
    code: 'PHY-102',
    semester: 2,
    description: 'Modern physics, wave mechanics, and thermodynamics.',
  },
]

try {
  const db = getDatabase()
  await runMigrations(db)

  const tx = await db.transaction('write')
  let inserted = 0
  try {
    for (const subject of SAMPLE_SUBJECTS) {
      const res = await tx.execute({
        sql: 'INSERT OR IGNORE INTO subjects (name, code, semester, description) VALUES (?, ?, ?, ?)',
        args: [subject.name, subject.code, subject.semester, subject.description],
      })
      inserted += res.rowsAffected || 0
    }
    await tx.commit()
  } catch (error) {
    await tx.rollback()
    throw error
  }

  console.log(`Seed complete: ${inserted} new subject(s) inserted.`)
} catch (error) {
  console.error('Seed failed:', error.message)
  process.exitCode = 1
} finally {
  closeDatabase()
}
