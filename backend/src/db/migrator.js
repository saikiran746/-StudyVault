import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDatabase } from '../config/database.js'

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))
const MIGRATIONS_DIR = path.join(currentDirectory, 'migrations')

export async function runMigrations(db = getDatabase()) {
  await db.execute('PRAGMA foreign_keys = ON')

  await db.execute(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  const appliedResult = await db.execute('SELECT name FROM schema_migrations')
  const appliedSet = new Set(appliedResult.rows.map((row) => row.name))

  const migrationFiles = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort()

  const executed = []

  for (const file of migrationFiles) {
    if (appliedSet.has(file)) {
      continue
    }

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8')
    const tx = await db.transaction('write')
    try {
      await tx.executeMultiple(sql)
      await tx.execute({
        sql: 'INSERT INTO schema_migrations (name) VALUES (?)',
        args: [file],
      })
      await tx.commit()
      executed.push(file)
    } catch (error) {
      await tx.rollback()
      throw error
    }
  }

  return {
    executed,
    skipped: migrationFiles.filter((file) => appliedSet.has(file)),
  }
}
