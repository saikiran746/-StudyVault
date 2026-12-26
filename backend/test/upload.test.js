import assert from 'node:assert/strict'
import test from 'node:test'
import mongoose from 'mongoose'
import { attachNoteFile, deleteStudentNote } from '../src/services/note.service.js'
import { buildStoragePath } from '../src/services/supabaseStorage.service.js'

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

test('Supabase Storage upload service, duplicate protection, and safe cleanup', async () => {
  const noteRepo = createInMemoryNoteRepo()
  const owner = { id: 1, role: 'student' }
  const otherStudent = { id: 2, role: 'student' }
  const noteId = new mongoose.Types.ObjectId().toString()
  const storageObjects = new Map()

  const uploadToStorage = async (storagePath, buffer) => {
    storageObjects.set(storagePath, buffer)
    return { path: storagePath }
  }
  const deleteFromStorage = async (storagePath) => {
    storageObjects.delete(storagePath)
    return true
  }

  noteRepo._seed({
    _id: noteId,
    title: 'Python Notes',
    description: 'Intro to Python',
    subjectId: 1,
    uploadedBy: owner.id,
    approvalStatus: 'pending',
    fileStatus: 'pending_upload',
  })

  // 1. Storage path format
  const samplePath = buildStoragePath(owner.id, noteId, 'python-notes.pdf')
  assert.ok(samplePath.startsWith(`notes/${owner.id}/${noteId}/`))
  assert.ok(samplePath.endsWith('.pdf'))

  // 2. Missing file rejected
  await assert.rejects(
    () => attachNoteFile(noteId, null, owner, { noteRepo, uploadToStorage, deleteFromStorage }),
    (err) => err.status === 400,
  )

  // 3. Non-owner upload rejected
  await assert.rejects(
    () =>
      attachNoteFile(
        noteId,
        {
          originalname: 'other.pdf',
          mimetype: 'application/pdf',
          size: 5,
          buffer: Buffer.from('other'),
        },
        otherStudent,
        { noteRepo, uploadToStorage, deleteFromStorage },
      ),
    (err) => err.status === 403,
  )

  // 4. Successful PDF upload
  const result = await attachNoteFile(
    noteId,
    {
      originalname: 'python-notes.pdf',
      mimetype: 'application/pdf',
      size: 17,
      buffer: Buffer.from('dummy pdf content'),
    },
    owner,
    { noteRepo, uploadToStorage, deleteFromStorage },
  )
  assert.equal(result.file.fileType, 'PDF')
  assert.equal(result.file.fileStatus, 'uploaded')
  assert.equal(result.note.approvalStatus, 'pending')
  assert.equal('filePath' in result.note, false)
  assert.equal(storageObjects.size, 1)

  // 5. Duplicate upload rejected
  await assert.rejects(
    () =>
      attachNoteFile(
        noteId,
        {
          originalname: 'dup.pdf',
          mimetype: 'application/pdf',
          size: 3,
          buffer: Buffer.from('dup'),
        },
        owner,
        { noteRepo, uploadToStorage, deleteFromStorage },
      ),
    (err) => err.status === 409,
  )

  // 6. Note deletion removes Supabase object
  await deleteStudentNote(noteId, owner, { noteRepo, deleteFromStorage })
  assert.equal(storageObjects.size, 0)

  // 7. Failure recovery: Supabase deletion fails -> isDeleting preserved, retry succeeds
  const retryId = new mongoose.Types.ObjectId().toString()
  const retryPath = `notes/1/${retryId}/doc.pdf`
  storageObjects.set(retryPath, Buffer.from('retry'))
  noteRepo._seed({
    _id: retryId,
    title: 'Retry Note',
    description: 'Test retry',
    subjectId: 1,
    uploadedBy: owner.id,
    filePath: retryPath,
    storedFileName: 'doc.pdf',
    fileStatus: 'uploaded',
    approvalStatus: 'approved',
    isDeleting: false,
  })

  await assert.rejects(() =>
    deleteStudentNote(retryId, owner, {
      noteRepo,
      deleteFromStorage: async () => {
        throw new Error('Network timeout')
      },
    }),
  )
  assert.equal((await noteRepo.findNoteById(retryId)).isDeleting, true)
  assert.equal(storageObjects.has(retryPath), true)

  // Retry succeeds even if storage object is already missing (404)
  await deleteStudentNote(retryId, owner, {
    noteRepo,
    deleteFromStorage: async () => {
      const err = new Error('Object not found')
      err.status = 404
      throw err
    },
  })
  assert.equal(await noteRepo.findNoteById(retryId), null)
})
