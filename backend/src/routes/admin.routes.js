import { Router } from 'express'
import {
  createAdminNote,
  getAllNotes,
  getPendingNotes,
  updateNoteStatus,
} from '../controllers/adminNote.controller.js'
import {
  getAllUsers,
  getDashboard,
  getUserById,
  patchUserStatus,
  removeUser,
} from '../controllers/adminUser.controller.js'
import { authenticateToken } from '../middleware/authenticateToken.js'
import { authorizeRoles } from '../middleware/authorizeRoles.js'
import { uploadNoteFileMiddleware } from '../middleware/upload.js'
import { validateRequest } from '../middleware/validateRequest.js'

const router = Router()

router.use(authenticateToken, authorizeRoles('admin'))

router.get('/dashboard', getDashboard)

router.get('/users', getAllUsers)
router.get('/users/:id', getUserById)
router.patch(
  '/users/:id/status',
  validateRequest({
    body: {
      status: { required: true, allowedValues: ['active', 'inactive'] },
    },
  }),
  patchUserStatus,
)
router.delete('/users/:id', removeUser)

router.get('/notes', getAllNotes)
router.post('/notes', uploadNoteFileMiddleware, createAdminNote)
router.get('/notes/pending', getPendingNotes)
router.patch(
  '/notes/:id/status',
  validateRequest({
    body: {
      status: { required: true, allowedValues: ['approved', 'rejected'] },
      moderationNote: { type: 'string', maxLength: 500 },
    },
  }),
  updateNoteStatus,
)

export default router
