import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import mongoose from 'mongoose'
import {
  deleteUploadedFile,
  ensureUploadDir,
  fileExists,
  resolveSafeUploadPath,
} from '../src/config/storage.js'
import { attachNoteFile, deleteStudentNote } from '../src/services/note.service.js'

function createInMemoryNoteRepo() {
  const store = []
  return {
    async findNoteById(id) {
      return store.find((item) => item._id === id) || null
    },
    async updateNote(id, updates) {
      const idx = store.findIndex((item) => item._id === id)
      if (idx === -1) return null
      store[idx] = { ...store[idx], ...updates }
      return store[idx]
    },
    async deleteNote(id) {
      const idx = store.findIndex((item) => item._id === id)
      if (idx === -1) return null
      const [removed] = store.splice(idx, 1)
      return removed
    },
    _seed(doc) {
      store.push(doc)
    },
  }
}

test('File upload service, duplicate protection, path traversal prevention, and safe cleanup', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'studyvault-uploads-'))
  await ensureUploadDir(tempDir)

  try {
    const noteRepo = createInMemoryNoteRepo()
    const owner = { id: 1, role: 'student' }
    const otherStudent = { id: 2, role: 'student' }
    const noteId = new mongoose.Types.ObjectId().toString()

    noteRepo._seed({
      _id: noteId,
      title: 'Python Notes',
      description: 'Intro to Python',
      subjectId: 1,
      uploadedBy: owner.id,
      approvalStatus: 'pending',
      fileStatus: 'pending_upload',
    })

    const storedName = 'uuid-1234.pdf'
    const storedPath = resolveSafeUploadPath(storedName, tempDir)
    await fs.writeFile(storedPath, 'dummy pdf content')

    // 1. Missing file rejected
    await assert.rejects(
      () => attachNoteFile(noteId, null, owner, { noteRepo, uploadDir: tempDir }),
      (err) => err.status === 400,
    )

    // 2. Non-owner upload rejected & temp file cleaned up
    const otherFile = path.join(tempDir, 'other.pdf')
    await fs.writeFile(otherFile, 'other')
    await assert.rejects(
      () =>
        attachNoteFile(
          noteId,
          {
            originalname: 'other.pdf',
            filename: 'other.pdf',
            path: otherFile,
            mimetype: 'application/pdf',
            size: 5,
          },
          otherStudent,
          { noteRepo, uploadDir: tempDir },
        ),
      (err) => err.status === 403,
    )
    assert.equal(await fileExists(otherFile), false)

    // 3. Successful PDF upload
    const result = await attachNoteFile(
      noteId,
      {
        originalname: 'python-notes.pdf',
        filename: storedName,
        path: storedPath,
        mimetype: 'application/pdf',
        size: 17,
      },
      owner,
      { noteRepo, uploadDir: tempDir },
    )
    assert.equal(result.file.fileType, 'PDF')
    assert.equal(result.file.fileStatus, 'uploaded')
    assert.equal(result.note.approvalStatus, 'pending')
    assert.equal('filePath' in result.note, false)

    // 4. Duplicate upload rejected & temp file cleaned up
    const dupFile = path.join(tempDir, 'dup.pdf')
    await fs.writeFile(dupFile, 'dup')
    await assert.rejects(
      () =>
        attachNoteFile(
          noteId,
          {
            originalname: 'dup.pdf',
            filename: 'dup.pdf',
            path: dupFile,
            mimetype: 'application/pdf',
            size: 3,
          },
          owner,
          { noteRepo, uploadDir: tempDir },
        ),
      (err) => err.status === 409,
    )
    assert.equal(await fileExists(dupFile), false)

    // 5. Path traversal prevention
    await assert.rejects(() => deleteUploadedFile('/outside/secret.txt', tempDir))

    // 6. Note deletion removes attached file
    await deleteStudentNote(noteId, owner, { noteRepo, uploadDir: tempDir })
    assert.equal(await fileExists(storedPath), false)
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true })
  }
})
