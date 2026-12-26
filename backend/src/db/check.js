import { checkDatabaseConnection, closeDatabase } from '../config/database.js'

const connected = await checkDatabaseConnection()
console.log(connected ? 'SQLite / libSQL database connection OK' : 'Database connection FAILED')
if (!connected) {
  process.exitCode = 1
}
closeDatabase()
