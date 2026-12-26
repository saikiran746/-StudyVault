import assert from 'node:assert/strict'
import test from 'node:test'
import { createDatabaseConnection } from '../src/config/database.js'
import { runMigrations } from '../src/db/migrator.js'
import { getDashboardStats } from '../src/services/adminDashboard.service.js'
import {
  deleteExistingUser,
  getUserDetails,
  listUsers,
  updateUserStatus,
} from '../src/services/adminUser.service.js'
import { createAdminAccount, registerStudent } from '../src/services/auth.service.js'
import {
  createNewSubject,
  deleteExistingSubject,
  getSubjectDetails,
  listSubjects,
  updateExistingSubject,
} from '../src/services/subject.service.js'

test('Subject management, User management, and Admin Dashboard services', async () => {
  const db = createDatabaseConnection(':memory:')
  await runMigrations(db)

  try {
    const { user: admin } = await createAdminAccount(
      {
        full_name: 'Admin User',
        email: 'admin@studyvault.edu',
        password: 'Password123',
        confirm_password: 'Password123',
      },
      db,
    )

    const { user: student } = await registerStudent(
      {
        full_name: 'Student User',
        email: 'student@studyvault.edu',
        student_id: 'STU-001',
        college_name: 'State University',
        password: 'Password123',
        confirm_password: 'Password123',
      },
      db,
    )

    // 1. Subject CRUD & duplicate/reference protection
    const subject = await createNewSubject(
      { name: 'Algorithms', code: 'cs-301', semester: 4, description: 'Core CS' },
      admin,
      { db },
    )
    assert.equal(subject.code, 'CS-301')
    assert.equal((await getSubjectDetails(subject.id, { db })).name, 'Algorithms')
    assert.equal((await listSubjects({ q: 'Algo' }, { db })).items.length, 1)

    await assert.rejects(
      () =>
        createNewSubject(
          { name: 'Dup', code: 'CS-301', semester: 4, description: 'Dup' },
          admin,
          { db },
        ),
      (err) => err.status === 409,
    )

    const updatedSubject = await updateExistingSubject(
      subject.id,
      { name: 'Advanced Algorithms' },
      { db },
    )
    assert.equal(updatedSubject.name, 'Advanced Algorithms')

    // Referenced by notes -> 409
    await assert.rejects(
      () =>
        deleteExistingSubject(subject.id, {
          db,
          countNotesBySubject: async () => 2,
        }),
      (err) => err.status === 409,
    )

    // Unused -> deleted
    const deletedSub = await deleteExistingSubject(subject.id, {
      db,
      countNotesBySubject: async () => 0,
    })
    assert.equal(deletedSub.id, subject.id)

    // 2. User management: search, filter, status, self-protection, last-admin protection
    const userList = await listUsers({ q: 'Student', role: 'student', status: 'active' }, { db })
    assert.equal(userList.items.length, 1)
    assert.equal('password_hash' in userList.items[0], false)
    assert.equal((await getUserDetails(student.id, { db })).email, 'student@studyvault.edu')

    // Self-deactivation & last-admin protection
    await assert.rejects(
      () => updateUserStatus(admin.id, 'inactive', admin, { db }),
      (err) => err.status === 400,
    )
    await assert.rejects(
      () => deleteExistingUser(admin.id, admin, { db, countNotesByUser: async () => 0 }),
      (err) => err.status === 400,
    )

    const deactivated = await updateUserStatus(student.id, 'inactive', admin, { db })
    assert.equal(deactivated.status, 'inactive')

    // User with owned notes cannot be deleted
    await assert.rejects(
      () => deleteExistingUser(student.id, admin, { db, countNotesByUser: async () => 1 }),
      (err) => err.status === 409,
    )

    // 3. Admin Dashboard stats
    const mockNoteModel = {
      async countDocuments(filter) {
        if (!Object.keys(filter).length) return 5
        if (filter.approvalStatus === 'pending') return 2
        if (filter.approvalStatus === 'approved') return 2
        if (filter.approvalStatus === 'rejected') return 1
        return 0
      },
      async aggregate() {
        return [{ totalDownloads: 42 }]
      },
      find() {
        return {
          sort() {
            return this
          },
          limit() {
            return this
          },
          async lean() {
            return [{ _id: '1', title: 'Sample Note', filePath: '/secret' }]
          },
        }
      },
    }

    const stats = await getDashboardStats({ db, noteModel: mockNoteModel })
    assert.equal(stats.users.total, 2)
    assert.equal(stats.users.active, 1)
    assert.equal(stats.notes.total, 5)
    assert.equal(stats.notes.totalDownloads, 42)
    assert.equal('filePath' in stats.recentNotes[0], false)
  } finally {
    db.close()
  }
})
