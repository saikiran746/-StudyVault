import dns from 'node:dns'
import { MongoClient } from 'mongodb'
import { env } from '../config/env.js'

dns.setServers(['8.8.8.8', '1.1.1.1'])

async function run() {
  if (!env.mongoUri) {
    console.error('MONGODB_URI is not configured in backend/.env')
    process.exitCode = 1
    return
  }

  const client = new MongoClient(env.mongoUri, { serverSelectionTimeoutMS: 5000 })

  try {
    await client.connect()
    const db = client.db(env.mongoDbName)
    await db.command({ ping: 1 })
    console.log('Native MongoDB driver ping OK')
  } catch (error) {
    console.error('Native MongoDB driver connection failed:', error.message)
    process.exitCode = 1
  } finally {
    await client.close()
  }
}

run()
