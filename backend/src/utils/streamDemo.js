import fs from 'node:fs'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

export function createChunkBuffer(text) {
  const buffer = Buffer.from(String(text), 'utf8')
  return {
    buffer,
    byteLength: Buffer.byteLength(buffer),
  }
}

export async function writeChunksToFile(chunks, destinationPath) {
  const writable = fs.createWriteStream(destinationPath)
  const readable = Readable.from(chunks.map((chunk) => Buffer.from(chunk)))
  await pipeline(readable, writable)
  return destinationPath
}
