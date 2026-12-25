import dns from 'node:dns'
import mongoose from 'mongoose'
import { env } from './env.js'

dns.setServers(['8.8.8.8', '1.1.1.1'])

export async function connectMongoDB(uri = env.mongoUri, dbName = env.mongoDbName) {
  if (!uri) {
    return { connected: false, reason: 'MONGODB_URI is not configured' }
  }

  if (mongoose.connection.readyState === 1) {
    return { connected: true }
  }

  try {
    await mongoose.connect(uri, {
      dbName,
      serverSelectionTimeoutMS: 5000,
    })
    return { connected: true }
  } catch (error) {
    return { connected: false, reason: error.message }
  }
}

export function getMongoConnectionStatus() {
  return {
    connected: mongoose.connection.readyState === 1,
    readyState: mongoose.connection.readyState,
  }
}

export async function closeMongoDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
}
