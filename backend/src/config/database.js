import fs from 'node:fs'
import path from 'node:path'
import { createClient } from '@libsql/client'
import { env } from './env.js'

let dbInstance = null

export function createDatabaseConnection(customTarget) {
  if (customTarget === ':memory:') {
    return createClient({ url: ':memory:' })
  }

  if (!customTarget && env.databaseMode === 'turso' && env.tursoDatabaseUrl) {
    return createClient({
      url: env.tursoDatabaseUrl,
      authToken: env.tursoAuthToken || undefined,
    })
  }

  const dbPath = customTarget || env.sqliteDbPath
  const directory = path.dirname(dbPath)
  if (!fs.existsSync(directory)) {
    fs.mkdirSync(directory, { recursive: true })
  }

  const fileUrl = `file:${dbPath.replace(/\\/g, '/')}`
  return createClient({ url: fileUrl })
}

export function getDatabase() {
  if (!dbInstance) {
    dbInstance = createDatabaseConnection()
  }
  return dbInstance
}

export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close()
    dbInstance = null
  }
}

export async function checkDatabaseConnection(db = getDatabase()) {
  try {
    const result = await db.execute('SELECT 1 AS ok')
    return Boolean(result?.rows?.[0]?.ok === 1)
  } catch {
    return false
  }
}
