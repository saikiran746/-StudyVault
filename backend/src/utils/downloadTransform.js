import { Transform } from 'node:stream'

export function createByteCountTransform() {
  let bytesProcessed = 0

  const transform = new Transform({
    transform(chunk, _encoding, callback) {
      bytesProcessed += chunk.length
      callback(null, chunk)
    },
  })

  transform.getBytesProcessed = () => bytesProcessed
  return transform
}
