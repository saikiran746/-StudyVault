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

test('SQLite / libSQL database integration, migrations, repositories, and constraints', async () => {
  const db = createDatabaseConnection(':memory:')

  try {
    assert.equal(await checkDatabaseConnection(db), true)

    const firstRun = await runMigrations(db)
    assert.deepEqual(firstRun.executed, ['001_initial_schema.sql'])

    const secondRun = await runMigrations(db)
    assert.deepEqual(secondRun.executed, [])
    assert.deepEqual(secondRun.skipped, ['001_initial_schema.sql'])

    const tablesResult = await db.execute(
      "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
    )
    const tables = tablesResult.rows.map((row) => row.name)
    assert.ok(tables.includes('users'))
    assert.ok(tables.includes('subjects'))
    assert.ok(tables.includes('schema_migrations'))

    const student = await createUser(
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

    const fetchedById = await findUserById(student.id, db)
    assert.equal(fetchedById.full_name, 'Aarav Patel')
    assert.equal('password_hash' in fetchedById, false)

    assert.equal((await findUserByEmail('aarav@stateuniv.edu', db)).id, student.id)
    assert.equal((await findUserByStudentId('STU-1001', db)).id, student.id)
    assert.equal((await getAllUsers(db)).length, 1)

    const updatedUser = await updateUser(student.id, { college_name: 'Tech Institute' }, db)
    assert.equal(updatedUser.college_name, 'Tech Institute')

    await assert.rejects(() =>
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
      ),
    )

    const subject = await createSubject(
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
    assert.equal((await getSubjectById(subject.id, db)).name, 'Database Systems')
    assert.equal((await getAllSubjects(db)).length, 1)

    const joined = await getSubjectsWithCreator(db)
    assert.equal(joined[0].creator_name, 'Aarav Patel')
    assert.equal(joined[0].creator_email, 'aarav@stateuniv.edu')

    const updatedSubject = await updateSubject(subject.id, { name: 'Advanced Databases' }, db)
    assert.equal(updatedSubject.name, 'Advanced Databases')

    await assert.rejects(() =>
      createSubject(
        {
          name: 'Invalid FK',
          code: 'BAD-999',
          semester: 1,
          created_by: 99999,
        },
        db,
      ),
    )

    assert.equal(await deleteUser(student.id, db), true)
    const afterUserDelete = await getSubjectById(subject.id, db)
    assert.equal(afterUserDelete.created_by, null)

    assert.equal(await deleteSubject(subject.id, db), true)
    assert.equal(await getSubjectById(subject.id, db), null)
  } finally {
    db.close()
  }
})
