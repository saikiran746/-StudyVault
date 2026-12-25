import assert from 'node:assert/strict'
import test from 'node:test'
import { connectMongoDB, getMongoConnectionStatus } from '../src/config/mongodb.js'
import Note from '../src/models/Note.js'

function buildValidNote(overrides = {}) {
  return {
    title: 'Dynamic Programming Summary',
    description: 'Comprehensive midterm revision notes on memoization and tabulation.',
    subjectId: 1,
    uploadedBy: 1,
    fileName: 'dp-summary.pdf',
    storedFileName: '1700000000-dp-summary.pdf',
    filePath: 'uploads/notes/1700000000-dp-summary.pdf',
    fileType: 'PDF',
    mimeType: 'application/pdf',
    fileSize: 204800,
    tags: [' algorithms ', ' dp '],
    ...overrides,
  }
}

test('Note Mongoose schema validation, defaults, timestamps, and indexes', () => {
  const validNote = new Note(buildValidNote())
  assert.equal(validNote.validateSync(), undefined)
  assert.equal(validNote.downloadCount, 0)
  assert.equal(validNote.approvalStatus, 'pending')
  assert.deepEqual(validNote.tags, ['algorithms', 'dp'])
  assert.ok(Note.schema.options.timestamps)

  const missingTitle = new Note(buildValidNote({ title: '' }))
  assert.ok(missingTitle.validateSync().errors.title)

  const missingDescription = new Note(buildValidNote({ description: '' }))
  assert.ok(missingDescription.validateSync().errors.description)

  const invalidSubjectId = new Note(buildValidNote({ subjectId: -1 }))
  assert.ok(invalidSubjectId.validateSync().errors.subjectId)

  const invalidUploadedBy = new Note(buildValidNote({ uploadedBy: 1.5 }))
  assert.ok(invalidUploadedBy.validateSync().errors.uploadedBy)

  const invalidFileType = new Note(buildValidNote({ fileType: 'EXE' }))
  assert.ok(invalidFileType.validateSync().errors.fileType)

  const invalidApprovalStatus = new Note(buildValidNote({ approvalStatus: 'archived' }))
  assert.ok(invalidApprovalStatus.validateSync().errors.approvalStatus)

  const invalidFileSize = new Note(buildValidNote({ fileSize: 0 }))
  assert.ok(invalidFileSize.validateSync().errors.fileSize)

  const indexes = Note.schema.indexes()
  assert.ok(indexes.length >= 6)
})

test('MongoDB connection handling when URI is missing', async () => {
  const result = await connectMongoDB('', 'studyvault')
  assert.equal(result.connected, false)
  assert.equal(getMongoConnectionStatus().connected, false)
})
