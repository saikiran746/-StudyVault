import { Router } from 'express'
import {
  create,
  download,
  getById,
  listApproved,
  listMine,
  remove,
  update,
  uploadFile,
} from '../controllers/note.controller.js'
import { authenticateToken } from '../middleware/authenticateToken.js'
import { authorizeRoles } from '../middleware/authorizeRoles.js'
import { uploadNoteFileMiddleware } from '../middleware/upload.js'
import { validateRequest } from '../middleware/validateRequest.js'

const router = Router()

router.use(authenticateToken)

router.get('/', listApproved)
router.get('/my', listMine)

router.post(
  '/',
  authorizeRoles('student'),
  validateRequest({
    body: {
      title: { required: true, type: 'string', minLength: 2, maxLength: 150 },
      description: { required: true, type: 'string', minLength: 5, maxLength: 1000 },
      subjectId: { required: true, type: 'number' },
    },
  }),
  create,
)

router.get('/:id', getById)
router.get('/:id/download', download)

router.put(
  '/:id',
  validateRequest({
    body: {
      title: { type: 'string', minLength: 2, maxLength: 150 },
      description: { type: 'string', minLength: 5, maxLength: 1000 },
      subjectId: { type: 'number' },
    },
  }),
  update,
)

router.delete('/:id', remove)
router.post('/:id/file', authorizeRoles('student'), uploadNoteFileMiddleware, uploadFile)

export default router
