import crypto from 'node:crypto'
import path from 'node:path'
import multer from 'multer'
import { ensureUploadDir, NOTES_UPLOAD_DIR } from '../config/storage.js'

export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024

export const ALLOWED_FILE_TYPES = Object.freeze({
  '.pdf': {
    fileType: 'PDF',
    mimeTypes: ['application/pdf'],
  },
  '.docx': {
    fileType: 'DOCX',
    mimeTypes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  },
  '.ppt': {
    fileType: 'PPT',
    mimeTypes: ['application/vnd.ms-powerpoint'],
  },
  '.pptx': {
    fileType: 'PPTX',
    mimeTypes: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  },
})

export function createNoteUploadMiddleware(uploadDir = NOTES_UPLOAD_DIR) {
  const storage = multer.diskStorage({
    destination(_req, _file, cb) {
      ensureUploadDir(uploadDir)
        .then((dir) => cb(null, dir))
        .catch((err) => cb(err))
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase()
      const uniqueName = `${crypto.randomUUID()}${ext}`
      cb(null, uniqueName)
    },
  })

  const fileFilter = (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase()
    const rule = ALLOWED_FILE_TYPES[ext]

    if (!rule) {
      const err = new Error('Unsupported file extension. Allowed: PDF, DOCX, PPT, PPTX.')
      err.status = 400
      return cb(err)
    }

    if (!rule.mimeTypes.includes(file.mimetype)) {
      const err = new Error('Invalid file MIME type.')
      err.status = 400
      return cb(err)
    }

    return cb(null, true)
  }

  const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
  }).single('file')

  return (req, res, next) => {
    upload(req, res, (err) => {
      if (!err) {
        return next()
      }

      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        const sizeErr = new Error('File size exceeds the 15 MB limit.')
        sizeErr.status = 400
        return next(sizeErr)
      }

      if (!err.status) {
        err.status = 400
      }

      return next(err)
    })
  }
}

export const uploadNoteFileMiddleware = createNoteUploadMiddleware()
