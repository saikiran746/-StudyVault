import fs from 'node:fs/promises'
import path from 'node:path'
import { env } from './env.js'

export const NOTES_UPLOAD_DIR = env.notesUploadDir

export async function ensureUploadDir(dirPath = NOTES_UPLOAD_DIR) {
  await fs.mkdir(dirPath, { recursive: true })
  return dirPath
}

export function resolveSafeUploadPath(storedFileName, dirPath = NOTES_UPLOAD_DIR) {
  if (!storedFileName || typeof storedFileName !== 'string') {
    throw new Error('Invalid stored filename')
  }

  const baseDir = path.resolve(dirPath)
  const resolved = path.resolve(baseDir, path.basename(storedFileName))

  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Path traversal detected')
  }

  return resolved
}

export async function fileExists(targetPath) {
  try {
    await fs.access(targetPath)
    return true
  } catch {
    return false
  }
}

export async function getFileStats(targetPath) {
  return fs.stat(targetPath)
}

export async function deleteUploadedFile(filePathOrName, dirPath = NOTES_UPLOAD_DIR) {
  if (!filePathOrName) {
    return false
  }

  const baseDir = path.resolve(dirPath)
  const resolved = path.isAbsolute(filePathOrName)
    ? path.resolve(filePathOrName)
    : resolveSafeUploadPath(filePathOrName, baseDir)

  if (!resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Refusing to delete file outside managed upload directory')
  }

  const exists = await fileExists(resolved)
  if (!exists) {
    return false
  }

  await fs.unlink(resolved)
  return true
}
