import readline from 'node:readline'
import { closeDatabase, getDatabase } from '../config/database.js'
import { runMigrations } from './migrator.js'
import { createAdminAccount } from '../services/auth.service.js'

function askQuestion(rl, query) {
  return new Promise((resolve) => {
    rl.question(query, (answer) => resolve(answer))
  })
}

function askHidden(query) {
  return new Promise((resolve) => {
    const stdin = process.stdin
    const stdout = process.stdout
    stdout.write(query)

    if (!stdin.isTTY) {
      const rl = readline.createInterface({ input: stdin, terminal: false })
      rl.once('line', (line) => {
        rl.close()
        resolve(line)
      })
      return
    }

    stdin.setRawMode(true)
    stdin.resume()
    stdin.setEncoding('utf8')

    let value = ''
    const onData = (char) => {
      if (char === '\r' || char === '\n' || char === '\u0004') {
        stdin.setRawMode(false)
        stdin.pause()
        stdin.removeListener('data', onData)
        stdout.write('\n')
        resolve(value)
      } else if (char === '\u0003') {
        stdin.setRawMode(false)
        process.exit(130)
      } else if (char === '\u007f' || char === '\b') {
        if (value.length > 0) {
          value = value.slice(0, -1)
        }
      } else {
        value += char
      }
    }

    stdin.on('data', onData)
  })
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  })

  try {
    const full_name = await askQuestion(rl, 'Administrator name: ')
    const email = await askQuestion(rl, 'Administrator email: ')
    rl.close()

    const password = await askHidden('Password (min 8 chars): ')
    const confirm_password = await askHidden('Confirm password: ')

    const db = getDatabase()
    await runMigrations(db)

    const { user } = await createAdminAccount(
      { full_name, email, password, confirm_password },
      db,
    )

    console.log(`Administrator created: ${user.email} (id=${user.id}, role=${user.role})`)
  } catch (error) {
    console.error('Failed to create administrator:', error.message)
    process.exitCode = 1
  } finally {
    closeDatabase()
  }
}

main()
