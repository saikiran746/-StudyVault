import assert from 'node:assert/strict'
import test from 'node:test'
import { checkDatabaseConnection, createDatabaseConnection } from '../src/config/database.js'
import { runMigrations } from '../src/db/migrator.js'
import {
  createSubject,
  deleteSubject,
  getAllSubjects,
  getSubjectById,
  getSubjectsWithCreator,
  updateSubject,
} from '../src/repositories/subject.repository.js'
import {
  createUser,
  deleteUser,
  findUserByEmail,
  findUserById,
  findUserByStudentId,
  getAllUsers,
  updateUser,
} from '../src/repositories/user.repository.js'

test('SQLite database integration, migrations, repositories, and constraints', () => {
  const db = createDatabaseConnection(':memory:')

  try {
    assert.equal(checkDatabaseConnection(db), true)

    const firstRun = runMigrations(db)
    assert.deepEqual(firstRun.executed, ['001_initial_schema.sql'])

    const secondRun = runMigrations(db)
    assert.deepEqual(secondRun.executed, [])
    assert.deepEqual(secondRun.skipped, ['001_initial_schema.sql'])

    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
      .all()
      .map((row) => row.name)
    assert.ok(tables.includes('users'))
    assert.ok(tables.includes('subjects'))
    assert.ok(tables.includes('schema_migrations'))

    const student = createUser(
      {
        full_name: 'Aarav Patel',
        email: 'aarav@stateuniv.edu',
        student_id: 'STU-1001',
        college_name: 'State University',
        password_hash: 'hashed-secret-value',
        role: 'student',
      },
      db,
    )
    assert.equal(student.email, 'aarav@stateuniv.edu')
    assert.equal('password_hash' in student, false)

    const fetchedById = findUserById(student.id, db)
    assert.equal(fetchedById.full_name, 'Aarav Patel')
    assert.equal('password_hash' in fetchedById, false)

    assert.equal(findUserByEmail('aarav@stateuniv.edu', db).id, student.id)
    assert.equal(findUserByStudentId('STU-1001', db).id, student.id)
    assert.equal(getAllUsers(db).length, 1)

    const updatedUser = updateUser(student.id, { college_name: 'Tech Institute' }, db)
    assert.equal(updatedUser.college_name, 'Tech Institute')

    assert.throws(() => {
      createUser(
        {
          full_name: 'Duplicate Email',
          email: 'aarav@stateuniv.edu',
          student_id: 'STU-1002',
          college_name: 'State University',
          password_hash: 'hash',
          role: 'student',
        },
        db,
      )
    })

    const subject = createSubject(
      {
        name: 'Database Systems',
        code: 'DB-310',
        semester: 4,
        description: 'Relational modeling and SQL',
        created_by: student.id,
      },
      db,
    )
    assert.equal(subject.code, 'DB-310')
    assert.equal(getSubjectById(subject.id, db).name, 'Database Systems')
    assert.equal(getAllSubjects(db).length, 1)

    const joined = getSubjectsWithCreator(db)
    assert.equal(joined[0].creator_name, 'Aarav Patel')
    assert.equal(joined[0].creator_email, 'aarav@stateuniv.edu')

    const updatedSubject = updateSubject(subject.id, { name: 'Advanced Databases' }, db)
    assert.equal(updatedSubject.name, 'Advanced Databases')

    assert.throws(() => {
      createSubject(
        {
          name: 'Invalid FK',
          code: 'BAD-999',
          semester: 1,
          created_by: 99999,
        },
        db,
      )
    })

    assert.equal(deleteUser(student.id, db), true)
    const afterUserDelete = getSubjectById(subject.id, db)
    assert.equal(afterUserDelete.created_by, null)

    assert.equal(deleteSubject(subject.id, db), true)
    assert.equal(getSubjectById(subject.id, db), null)
  } finally {
    db.close()
  }
})
