import fs from 'node:fs'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import mongoose from 'mongoose'
import {
  fileExists,
  getFileStats,
  NOTES_UPLOAD_DIR,
  resolveSafeUploadPath,
} from '../config/storage.js'
import * as defaultNoteRepo from '../repositories/note.repository.js'
import { createByteCountTransform } from '../utils/downloadTransform.js'
import { downloadBufferFromSupabase } from './supabaseStorage.service.js'

function createHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function sanitizeDownloadFilename(name) {
  return String(name || 'document')
    .replace(/["\\\r\n]/g, '_')
    .trim()
}

export async function prepareDownload(
  id,
  {
    noteRepo = defaultNoteRepo,
    uploadDir = NOTES_UPLOAD_DIR,
    downloadFromStorage = downloadBufferFromSupabase,
  } = {},
) {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError(400, 'Invalid note ID.')
  }

  const note = await noteRepo.findNoteById(id)
  if (!note) {
    throw createHttpError(404, 'Note not found.')
  }

  if (note.isDeleting || note.approvalStatus !== 'approved' || note.fileStatus !== 'uploaded') {
    throw createHttpError(404, 'Document is not available for download.')
  }

  if (!note.storedFileName || !note.fileName || !note.mimeType) {
    throw createHttpError(404, 'Document metadata is incomplete.')
  }

  if (note.filePath && note.filePath.startsWith('notes/')) {
    const buffer = await downloadFromStorage(note.filePath)
    return {
      note,
      buffer,
      filePath: null,
      fileSize: buffer.length,
    }
  }

  const filePath = resolveSafeUploadPath(note.storedFileName, uploadDir)
  const exists = await fileExists(filePath)
  if (!exists) {
    throw createHttpError(404, 'Document file not found.')
  }

  const stats = await getFileStats(filePath)

  return {
    note,
    buffer: null,
    filePath,
    fileSize: stats.size,
  }
}

export async function streamNoteDownload(
  id,
  res,
  {
    noteRepo = defaultNoteRepo,
    uploadDir = NOTES_UPLOAD_DIR,
    downloadFromStorage = downloadBufferFromSupabase,
  } = {},
) {
  const { note, buffer, filePath, fileSize } = await prepareDownload(id, {
    noteRepo,
    uploadDir,
    downloadFromStorage,
  })

  const safeName = sanitizeDownloadFilename(note.fileName)
  res.setHeader('Content-Type', note.mimeType)
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`)
  res.setHeader('Content-Length', String(fileSize))
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'private, no-store')

  const readStream = buffer ? Readable.from(buffer) : fs.createReadStream(filePath)
  const transformStream = createByteCountTransform()

  await pipeline(readStream, transformStream, res)
  await noteRepo.incrementDownloadCount(note._id)

  return {
    bytesStreamed: transformStream.getBytesProcessed(),
  }
}
