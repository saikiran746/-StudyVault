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
  runMigrations(db)

  const insertSubject = db.prepare(`
    INSERT OR IGNORE INTO subjects (name, code, semester, description)
    VALUES (?, ?, ?, ?)
  `)

  const seedTransaction = db.transaction(() => {
    let inserted = 0
    for (const subject of SAMPLE_SUBJECTS) {
      const res = insertSubject.run(
        subject.name,
        subject.code,
        subject.semester,
        subject.description,
      )
      inserted += res.changes
    }
    return inserted
  })

  const insertedCount = seedTransaction()
  console.log(`Seed complete: ${insertedCount} new subject(s) inserted.`)
} catch (error) {
  console.error('Seed failed:', error.message)
  process.exitCode = 1
} finally {
  closeDatabase()
}
