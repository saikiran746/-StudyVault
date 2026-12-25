import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { PassThrough } from 'node:stream'
import test from 'node:test'
import mongoose from 'mongoose'
import { ensureUploadDir, resolveSafeUploadPath } from '../src/config/storage.js'
import { streamNoteDownload } from '../src/services/download.service.js'
import { createByteCountTransform } from '../src/utils/downloadTransform.js'
import { createChunkBuffer, writeChunksToFile } from '../src/utils/streamDemo.js'

function createInMemoryNoteRepo() {
  const store = []
  return {
    async findNoteById(id) {
      return store.find((item) => item._id === id) || null
    },
    async incrementDownloadCount(id) {
      const note = store.find((item) => item._id === id)
      if (note) {
        note.downloadCount += 1
      }
      return note || null
    },
    _seed(doc) {
      store.push(doc)
    },
  }
}

function createMockStreamRes() {
  const stream = new PassThrough()
  const chunks = []
  stream.headers = {}
  stream.setHeader = (name, value) => {
    stream.headers[name.toLowerCase()] = value
  }
  stream.on('data', (chunk) => chunks.push(chunk))
  stream.getBodyBuffer = () => Buffer.concat(chunks)
  return stream
}

test('Secure file downloads, Transform/Writable streams, Buffer handling, and analytics', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'studyvault-download-'))
  await ensureUploadDir(tempDir)

  try {
    const noteRepo = createInMemoryNoteRepo()
    const approvedId = new mongoose.Types.ObjectId().toString()
    const pendingId = new mongoose.Types.ObjectId().toString()
    const rejectedId = new mongoose.Types.ObjectId().toString()
    const missingFileId = new mongoose.Types.ObjectId().toString()

    const storedName = 'approved-doc.pdf'
    const filePath = resolveSafeUploadPath(storedName, tempDir)
    const originalContent = 'StudyVault PDF binary stream content 1234567890'
    await fs.writeFile(filePath, originalContent, 'utf8')

    noteRepo._seed({
      _id: approvedId,
      title: 'Approved Note',
      fileName: 'python-notes.pdf',
      storedFileName: storedName,
      mimeType: 'application/pdf',
      approvalStatus: 'approved',
      fileStatus: 'uploaded',
      downloadCount: 0,
    })

    noteRepo._seed({
      _id: pendingId,
      title: 'Pending Note',
      fileName: 'pending.pdf',
      storedFileName: storedName,
      mimeType: 'application/pdf',
      approvalStatus: 'pending',
      fileStatus: 'uploaded',
      downloadCount: 0,
    })

    noteRepo._seed({
      _id: rejectedId,
      title: 'Rejected Note',
      fileName: 'rejected.pdf',
      storedFileName: storedName,
      mimeType: 'application/pdf',
      approvalStatus: 'rejected',
      fileStatus: 'uploaded',
      downloadCount: 0,
    })

    noteRepo._seed({
      _id: missingFileId,
      title: 'Missing Physical File',
      fileName: 'missing.pdf',
      storedFileName: 'does-not-exist.pdf',
      mimeType: 'application/pdf',
      approvalStatus: 'approved',
      fileStatus: 'uploaded',
      downloadCount: 0,
    })

    // 1. Successful approved download & downloadCount increment
    const res = createMockStreamRes()
    const result = await streamNoteDownload(approvedId, res, { noteRepo, uploadDir: tempDir })
    assert.equal(result.bytesStreamed, Buffer.byteLength(originalContent))
    assert.equal(res.getBodyBuffer().toString('utf8'), originalContent)
    assert.equal(res.headers['x-content-type-options'], 'nosniff')
    assert.equal(res.headers['cache-control'], 'private, no-store')
    assert.equal((await noteRepo.findNoteById(approvedId)).downloadCount, 1)

    // 2. Pending, rejected, invalid ObjectId, and missing file rejected without incrementing count
    await assert.rejects(
      () => streamNoteDownload(pendingId, createMockStreamRes(), { noteRepo, uploadDir: tempDir }),
      (err) => err.status === 404,
    )
    await assert.rejects(
      () => streamNoteDownload(rejectedId, createMockStreamRes(), { noteRepo, uploadDir: tempDir }),
      (err) => err.status === 404,
    )
    await assert.rejects(
      () => streamNoteDownload('bad-id', createMockStreamRes(), { noteRepo, uploadDir: tempDir }),
      (err) => err.status === 400,
    )
    await assert.rejects(
      () =>
        streamNoteDownload(missingFileId, createMockStreamRes(), { noteRepo, uploadDir: tempDir }),
      (err) => err.status === 404,
    )
    assert.equal((await noteRepo.findNoteById(pendingId)).downloadCount, 0)

    // 3. Transform stream & Writable/Buffer demo
    const transform = createByteCountTransform()
    transform.write(Buffer.from('abc'))
    transform.end(Buffer.from('de'))
    assert.equal(transform.getBytesProcessed(), 5)

    const { buffer, byteLength } = createChunkBuffer('hello')
    assert.equal(byteLength, 5)
    assert.equal(Buffer.isBuffer(buffer), true)

    const demoOut = path.join(tempDir, 'writable-demo.txt')
    await writeChunksToFile(['chunk1-', 'chunk2'], demoOut)
    assert.equal(await fs.readFile(demoOut, 'utf8'), 'chunk1-chunk2')
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true })
  }
})
