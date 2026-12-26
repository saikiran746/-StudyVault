import { closeDatabase, getDatabase } from '../config/database.js'
import { runMigrations } from './migrator.js'

try {
  const db = getDatabase()
  const result = await runMigrations(db)
  console.log('Migrations complete:', result)
} catch (error) {
  console.error('Migration failed:', error.message)
  process.exitCode = 1
} finally {
  closeDatabase()
}
