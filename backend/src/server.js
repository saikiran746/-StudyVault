import { createApp } from './app.js'
import { closeDatabase, getDatabase } from './config/database.js'
import { env } from './config/env.js'
import { closeMongoDB, connectMongoDB } from './config/mongodb.js'
import { runMigrations } from './db/migrator.js'

let server = null

async function startServer() {
  const db = getDatabase()
  await runMigrations(db)

  const mongoResult = await connectMongoDB()
  if (!mongoResult.connected) {
    console.warn(`MongoDB not connected: ${mongoResult.reason}`)
  } else {
    console.log('MongoDB connected')
  }

  const app = createApp()

  server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`StudyVault backend running on http://0.0.0.0:${env.port} (${env.nodeEnv})`)
    console.log(`Allowed frontend origin(s): ${env.clientOrigins.join(', ')}`)
  })
}

async function shutdown(signal) {
  console.log(`${signal} received. Closing the StudyVault backend...`)

  if (server) {
    await new Promise((resolve) => server.close(resolve))
  }

  closeDatabase()
  await closeMongoDB()
  process.exit(0)
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

startServer().catch((error) => {
  console.error('Failed to start StudyVault backend:', error.message)
  process.exit(1)
})
