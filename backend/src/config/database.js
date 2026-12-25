import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import { env } from './env.js'

let dbInstance = null

export function createDatabaseConnection(dbPath = env.sqliteDbPath) {
  if (dbPath !== ':memory:') {
    const directory = path.dirname(dbPath)
    if (!fs.existsSync(directory)) {
      fs.mkdirSync(directory, { recursive: true })
    }
  }

  const db = new Database(dbPath)
  db.pragma('foreign_keys = ON')

  if (dbPath !== ':memory:') {
    db.pragma('journal_mode = WAL')
  }

  return db
}

export function getDatabase() {
  if (!dbInstance) {
    dbInstance = createDatabaseConnection(env.sqliteDbPath)
  }
  return dbInstance
}

export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close()
    dbInstance = null
  }
}

export function checkDatabaseConnection(db = getDatabase()) {
  try {
    const row = db.prepare('SELECT 1 AS ok').get()
    return Boolean(row && row.ok === 1)
  } catch {
    return false
  }
}
