import { getDatabase } from '../config/database.js'
import Note from '../models/Note.js'
import { toPublicNote } from './note.service.js'

export async function getDashboardStats({ db = getDatabase(), noteModel = Note } = {}) {
  const userTotalsResult = await db.execute(
    `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active
    FROM users`,
  )
  const userTotals = userTotalsResult.rows[0]

  const [totalNotes, pendingNotes, approvedNotes, rejectedNotes, downloadsAgg, recentRaw] =
    await Promise.all([
      noteModel.countDocuments({}),
      noteModel.countDocuments({ approvalStatus: 'pending' }),
      noteModel.countDocuments({ approvalStatus: 'approved' }),
      noteModel.countDocuments({ approvalStatus: 'rejected' }),
      noteModel.aggregate([
        { $group: { _id: null, totalDownloads: { $sum: '$downloadCount' } } },
      ]),
      noteModel.find({}).sort({ createdAt: -1 }).limit(5).lean(),
    ])

  return {
    users: {
      total: userTotals?.total || 0,
      active: userTotals?.active || 0,
    },
    notes: {
      total: totalNotes,
      pending: pendingNotes,
      approved: approvedNotes,
      rejected: rejectedNotes,
      totalDownloads: downloadsAgg[0]?.totalDownloads || 0,
    },
    recentNotes: recentRaw.map(toPublicNote),
  }
}
