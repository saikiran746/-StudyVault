import assert from 'node:assert/strict'
import test from 'node:test'
import mongoose from 'mongoose'
import { createDatabaseConnection } from '../src/config/database.js'
import { runMigrations } from '../src/db/migrator.js'
import { createSubject } from '../src/repositories/subject.repository.js'
import {
  createStudentNote,
  deleteStudentNote,
  getNoteDetails,
  listApprovedNotes,
  listMyNotes,
  updateStudentNote,
} from '../src/services/note.service.js'

function createInMemoryNoteRepo() {
  const store = []

  return {
    async createNote(data) {
      const doc = {
        _id: new mongoose.Types.ObjectId().toString(),
        ...data,
        filePath: data.filePath ?? null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      store.push(doc)
      return doc
    },
    async findNoteById(id) {
      return store.find((item) => item._id === id) || null
    },
    async getApprovedNotes(query = {}) {
      return this.searchNotes({ approvalStatus: 'approved', fileStatus: 'uploaded' }, query)
    },
    async getNotesByUser(userId, query = {}) {
      return this.searchNotes({ uploadedBy: userId }, query)
    },
    async searchNotes(baseFilter = {}, query = {}) {
      let items = store.filter((item) =>
        Object.entries(baseFilter).every(([k, v]) => item[k] === v),
      )

      if (query.q) {
        const q = query.q.toLowerCase()
        items = items.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            (item.tags || []).some((t) => t.toLowerCase().includes(q)),
        )
      }

      if (query.subjectId) {
        items = items.filter((item) => item.subjectId === Number(query.subjectId))
      }

      const page = Number(query.page) || 1
      const limit = Number(query.limit) || 12
      const start = (page - 1) * limit
      return {
        items: items.slice(start, start + limit),
        pagination: {
          page,
          limit,
          total: items.length,
          totalPages: Math.ceil(items.length / limit) || 1,
        },
      }
    },
    async updateNote(id, updates) {
      const idx = store.findIndex((item) => item._id === id)
      if (idx === -1) return null
      store[idx] = { ...store[idx], ...updates, updatedAt: new Date().toISOString() }
      return store[idx]
    },
    async deleteNote(id) {
      const idx = store.findIndex((item) => item._id === id)
      if (idx === -1) return null
      const [removed] = store.splice(idx, 1)
      return removed
    },
    _seedRaw(doc) {
      store.push(doc)
    },
  }
}

test('Notes CRUD service: creation, SQLite subject check, ownership, visibility, search, and security', async () => {
  const db = createDatabaseConnection(':memory:')
  await runMigrations(db)

  try {
    const subject = await createSubject(
      { name: 'Algorithms', code: 'CS-301', semester: 4, description: 'Core CS' },
      db,
    )
    const noteRepo = createInMemoryNoteRepo()
    const student1 = { id: 1, role: 'student' }
    const student2 = { id: 2, role: 'student' }
    const admin = { id: 99, role: 'admin' }

    // 1. Student creates a note (forged fields ignored)
    const created = await createStudentNote(
      {
        title: 'Dynamic Programming',
        description: 'Memoization and tabulation guide.',
        subjectId: subject.id,
        uploadedBy: 999,
        approvalStatus: 'approved',
        downloadCount: 500,
        filePath: '/secret/path.pdf',
        tags: [' dp ', 'algorithms'],
      },
      student1,
      { noteRepo, db },
    )

    assert.equal(created.uploadedBy, student1.id)
    assert.equal(created.approvalStatus, 'pending')
    assert.equal(created.fileStatus, 'pending_upload')
    assert.equal(created.downloadCount, 0)
    assert.equal('filePath' in created, false)

    // 2. Invalid subject rejected
    await assert.rejects(
      () =>
        createStudentNote(
          { title: 'Test', description: 'Valid description', subjectId: 9999 },
          student1,
          { noteRepo, db },
        ),
      (err) => err.status === 400,
    )

    // 3. Owner can view own pending note; other student cannot
    const ownPending = await getNoteDetails(created._id, student1, { noteRepo })
    assert.equal(ownPending.title, 'Dynamic Programming')

    await assert.rejects(
      () => getNoteDetails(created._id, student2, { noteRepo }),
      (err) => err.status === 404,
    )

    // 4. Invalid ObjectId rejected
    await assert.rejects(
      () => getNoteDetails('not-an-object-id', student1, { noteRepo }),
      (err) => err.status === 400,
    )

    // 5. My notes includes pending notes
    const myNotes = await listMyNotes(student1, {}, { noteRepo })
    assert.equal(myNotes.items.length, 1)

    // 6. Approved + uploaded note appears in public listing without filePath
    const approvedId = new mongoose.Types.ObjectId().toString()
    noteRepo._seedRaw({
      _id: approvedId,
      title: 'Graph Algorithms',
      description: 'BFS and DFS summary.',
      subjectId: subject.id,
      uploadedBy: student2.id,
      approvalStatus: 'approved',
      fileStatus: 'uploaded',
      filePath: null,
      downloadCount: 10,
      tags: ['graphs'],
    })

    const approvedList = await listApprovedNotes({ q: 'Graph', subjectId: subject.id }, { noteRepo })
    assert.equal(approvedList.items.length, 1)
    assert.equal('filePath' in approvedList.items[0], false)

    // 7. Owner can update own note; another student cannot
    const updated = await updateStudentNote(
      created._id,
      { title: 'DP Updated', approvalStatus: 'approved' },
      student1,
      { noteRepo, db },
    )
    assert.equal(updated.title, 'DP Updated')
    assert.equal(updated.approvalStatus, 'pending')

    await assert.rejects(
      () => updateStudentNote(created._id, { title: 'Hacked' }, student2, { noteRepo, db }),
      (err) => err.status === 403,
    )

    // 8. Another student cannot delete; owner or admin can
    await assert.rejects(
      () => deleteStudentNote(created._id, student2, { noteRepo }),
      (err) => err.status === 403,
    )

    const deletedByOwner = await deleteStudentNote(created._id, student1, { noteRepo })
    assert.equal(deletedByOwner.id, created._id)

    const deletedByAdmin = await deleteStudentNote(approvedId, admin, { noteRepo })
    assert.equal(deletedByAdmin.id, approvedId)
  } finally {
    db.close()
  }
})
