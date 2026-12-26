import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getDatabase } from '../config/database.js'
import { env } from '../config/env.js'
import {
  createUser,
  findAuthUserByEmail,
  findUserByEmail,
  findUserByStudentId,
} from '../repositories/user.repository.js'

const SALT_ROUNDS = 10

function createHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function toSafeUser(user) {
  if (!user) {
    return null
  }
  const { password_hash: _removed, ...safeUser } = user
  return safeUser
}

export async function registerStudent(
  { full_name, email, student_id, college_name, password, confirm_password },
  db = getDatabase(),
) {
  if (password !== confirm_password) {
    throw createHttpError(400, 'Password confirmation does not match.')
  }

  const normalizedEmail = email.trim().toLowerCase()
  const normalizedStudentId = student_id.trim()

  if (await findUserByEmail(normalizedEmail, db)) {
    throw createHttpError(409, 'An account with this email already exists.')
  }

  if (await findUserByStudentId(normalizedStudentId, db)) {
    throw createHttpError(409, 'An account with this student ID already exists.')
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)

  const user = await createUser(
    {
      full_name: full_name.trim(),
      email: normalizedEmail,
      student_id: normalizedStudentId,
      college_name: college_name.trim(),
      password_hash: passwordHash,
      role: 'student',
      status: 'active',
    },
    db,
  )

  return { user: toSafeUser(user) }
}

export async function loginUser(
  { email, password },
  db = getDatabase(),
  jwtConfig = { secret: env.jwtSecret, expiresIn: env.jwtExpiresIn },
) {
  const normalizedEmail = email.trim().toLowerCase()
  const user = await findAuthUserByEmail(normalizedEmail, db)

  if (!user) {
    throw createHttpError(401, 'Invalid email or password.')
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash)
  if (!passwordMatches) {
    throw createHttpError(401, 'Invalid email or password.')
  }

  if (user.status !== 'active') {
    throw createHttpError(403, 'Account is inactive. Please contact an administrator.')
  }

  if (!jwtConfig?.secret) {
    throw createHttpError(500, 'JWT_SECRET is not configured.')
  }

  const token = jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    jwtConfig.secret,
    { expiresIn: jwtConfig.expiresIn || '7d' },
  )

  return {
    token,
    user: toSafeUser(user),
  }
}

export async function createAdminAccount(
  { full_name, email, password, confirm_password },
  db = getDatabase(),
) {
  if (!full_name?.trim() || !email?.trim() || !password) {
    throw createHttpError(400, 'Name, email, and password are required.')
  }

  if (password.length < 8) {
    throw createHttpError(400, 'Password must be at least 8 characters.')
  }

  if (password !== confirm_password) {
    throw createHttpError(400, 'Password confirmation does not match.')
  }

  const normalizedEmail = email.trim().toLowerCase()
  if (await findUserByEmail(normalizedEmail, db)) {
    throw createHttpError(409, 'An account with this email already exists.')
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)

  const admin = await createUser(
    {
      full_name: full_name.trim(),
      email: normalizedEmail,
      student_id: null,
      college_name: null,
      password_hash: passwordHash,
      role: 'admin',
      status: 'active',
    },
    db,
  )

  return { user: toSafeUser(admin) }
}
