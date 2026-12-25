import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getDatabase } from '../config/database.js'

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))
const MIGRATIONS_DIR = path.join(currentDirectory, 'migrations')

export function runMigrations(db = getDatabase()) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `)

  const appliedRows = db.prepare('SELECT name FROM schema_migrations').all()
  const appliedSet = new Set(appliedRows.map((row) => row.name))

  const migrationFiles = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort()

  const executed = []
  const insertMigration = db.prepare('INSERT INTO schema_migrations (name) VALUES (?)')

  for (const file of migrationFiles) {
    if (appliedSet.has(file)) {
      continue
    }

    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8')
    const applyTransaction = db.transaction(() => {
      db.exec(sql)
      insertMigration.run(file)
    })

    applyTransaction()
    executed.push(file)
  }

  return {
    executed,
    skipped: migrationFiles.filter((file) => appliedSet.has(file)),
  }
}
