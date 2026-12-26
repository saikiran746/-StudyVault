import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))

// Load backend/.env when present. Real secrets must never be committed.
dotenv.config({ path: path.resolve(currentDirectory, '../../.env') })

const DEFAULT_PORT = 5000
const DEFAULT_CLIENT_ORIGIN = 'http://localhost:5173'
const DEFAULT_SQLITE_DB_PATH = 'data/studyvault.db'
const DEFAULT_NOTES_UPLOAD_DIR = 'uploads/notes'
const BACKEND_ROOT = path.resolve(currentDirectory, '../..')

function resolvePort(rawPort) {
  if (rawPort === undefined || rawPort === '') {
    return DEFAULT_PORT
  }

  const port = Number(rawPort)

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.')
  }

  return port
}

function resolveOrigins(rawOrigins) {
  const origins = (rawOrigins || DEFAULT_CLIENT_ORIGIN)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  return origins.length > 0 ? origins : [DEFAULT_CLIENT_ORIGIN]
}

function resolveDatabasePath(rawPath) {
  const target = (rawPath || DEFAULT_SQLITE_DB_PATH).trim()
  if (target === ':memory:') {
    return target
  }
  return path.isAbsolute(target) ? target : path.resolve(BACKEND_ROOT, target)
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: resolvePort(process.env.PORT),
  clientOrigins: resolveOrigins(process.env.CLIENT_ORIGIN),
  sqliteDbPath: resolveDatabasePath(process.env.SQLITE_DB_PATH),
  databaseMode: process.env.DATABASE_MODE || 'local',
  tursoDatabaseUrl: process.env.TURSO_DATABASE_URL || '',
  tursoAuthToken: process.env.TURSO_AUTH_TOKEN || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  mongoUri: process.env.MONGODB_URI || '',
  mongoDbName: process.env.MONGODB_DB_NAME || 'studyvault',
  notesUploadDir: resolveDatabasePath(process.env.NOTES_UPLOAD_DIR || DEFAULT_NOTES_UPLOAD_DIR),
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY || '',
  supabaseBucket: process.env.SUPABASE_BUCKET || 'studyvault-notes',
})
