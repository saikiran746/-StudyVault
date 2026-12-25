import assert from 'node:assert/strict'
import test from 'node:test'
import mongoose from 'mongoose'
import {
  listAdminNotes,
  listPendingAdminNotes,
  moderateNoteStatus,
} from '../src/services/adminNote.service.js'
import { listApprovedNotes } from '../src/services/note.service.js'

function createInMemoryNoteRepo() {
  const store = []

  return {
    async findNoteById(id) {
      return store.find((item) => item._id === id) || null
    },
    async getApprovedNotes(query = {}) {
      return this.searchNotes({ approvalStatus: 'approved', fileStatus: 'uploaded' }, query)
    },
    async searchNotes(baseFilter = {}, query = {}) {
      const merged = { ...baseFilter }
      if (query.approvalStatus) merged.approvalStatus = query.approvalStatus
      if (query.fileStatus) merged.fileStatus = query.fileStatus

      const items = store.filter((item) =>
        Object.entries(merged).every(([k, v]) => item[k] === v),
      )

      return {
        items,
        pagination: { page: 1, limit: 12, total: items.length, totalPages: 1 },
      }
    },
    async updateNote(id, updates) {
      const idx = store.findIndex((item) => item._id === id)
      if (idx === -1) return null
      store[idx] = { ...store[idx], ...updates }
      return store[idx]
    },
    _seed(doc) {
      store.push(doc)
    },
  }
}

test('Admin notes moderation: listing, pending queue, approve, reject, and security', async () => {
  const noteRepo = createInMemoryNoteRepo()
  const adminUser = { id: 99, role: 'admin' }

  const uploadedPendingId = new mongoose.Types.ObjectId().toString()
  const noFilePendingId = new mongoose.Types.ObjectId().toString()

  noteRepo._seed({
    _id: uploadedPendingId,
    title: 'Uploaded Pending Note',
    description: 'Ready for review',
    subjectId: 1,
    uploadedBy: 1,
    fileName: 'notes.pdf',
    fileType: 'PDF',
    fileSize: 102400,
    filePath: '/private/uploads/notes.pdf',
    fileStatus: 'uploaded',
    approvalStatus: 'pending',
  })

  noteRepo._seed({
    _id: noFilePendingId,
    title: 'Metadata Only Note',
    description: 'No file attached yet',
    subjectId: 1,
    uploadedBy: 2,
    fileStatus: 'pending_upload',
    approvalStatus: 'pending',
  })

  // 1. Admin lists all notes without exposing filePath
  const allNotes = await listAdminNotes({}, { noteRepo })
  assert.equal(allNotes.items.length, 2)
  assert.equal('filePath' in allNotes.items[0], false)

  // 2. Pending queue only includes pending + uploaded notes
  const pendingNotes = await listPendingAdminNotes({}, { noteRepo })
  assert.equal(pendingNotes.items.length, 1)
  assert.equal(pendingNotes.items[0]._id, uploadedPendingId)

  // 3. Cannot approve note without an uploaded file
  await assert.rejects(
    () =>
      moderateNoteStatus(noFilePendingId, { status: 'approved' }, adminUser, { noteRepo }),
    (err) => err.status === 400,
  )

  // 4. Invalid ObjectId & invalid status rejected
  await assert.rejects(
    () => moderateNoteStatus('bad-id', { status: 'approved' }, adminUser, { noteRepo }),
    (err) => err.status === 400,
  )
  await assert.rejects(
    () =>
      moderateNoteStatus(uploadedPendingId, { status: 'archived' }, adminUser, { noteRepo }),
    (err) => err.status === 400,
  )

  // 5. Admin approves uploaded note -> appears in public listing
  const approved = await moderateNoteStatus(
    uploadedPendingId,
    { status: 'approved', moderationNote: 'Verified' },
    adminUser,
    { noteRepo },
  )
  assert.equal(approved.approvalStatus, 'approved')
  assert.equal(approved.reviewedBy, adminUser.id)
  assert.ok(approved.reviewedAt instanceof Date)
  assert.equal(approved.moderationNote, 'Verified')
  assert.equal('filePath' in approved, false)

  const publicAfterApprove = await listApprovedNotes({}, { noteRepo })
  assert.equal(publicAfterApprove.items.length, 1)

  // 6. Admin rejects note -> removed from public listing
  const rejected = await moderateNoteStatus(
    uploadedPendingId,
    { status: 'rejected', moderationNote: 'Incomplete' },
    adminUser,
    { noteRepo },
  )
  assert.equal(rejected.approvalStatus, 'rejected')

  const publicAfterReject = await listApprovedNotes({}, { noteRepo })
  assert.equal(publicAfterReject.items.length, 0)
})
