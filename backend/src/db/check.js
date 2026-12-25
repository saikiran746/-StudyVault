import { checkDatabaseConnection, closeDatabase } from '../config/database.js'

const connected = checkDatabaseConnection()
console.log(connected ? 'SQLite database connection OK' : 'SQLite database connection FAILED')
if (!connected) {
  process.exitCode = 1
}
closeDatabase()
