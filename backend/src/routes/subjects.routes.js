import { Router } from 'express'
import { create, getAll, getById, remove, update } from '../controllers/subject.controller.js'
import { authenticateToken } from '../middleware/authenticateToken.js'
import { authorizeRoles } from '../middleware/authorizeRoles.js'
import { validateRequest } from '../middleware/validateRequest.js'

const router = Router()

router.use(authenticateToken)

router.get('/', getAll)
router.get('/:id', getById)

router.post(
  '/',
  authorizeRoles('admin'),
  validateRequest({
    body: {
      name: { required: true, type: 'string', minLength: 2, maxLength: 100 },
      code: { required: true, type: 'string', minLength: 2, maxLength: 20 },
      semester: { required: true, type: 'number' },
      description: { type: 'string', maxLength: 500 },
    },
  }),
  create,
)

router.put(
  '/:id',
  authorizeRoles('admin'),
  validateRequest({
    body: {
      name: { type: 'string', minLength: 2, maxLength: 100 },
      code: { type: 'string', minLength: 2, maxLength: 20 },
      semester: { type: 'number' },
      description: { type: 'string', maxLength: 500 },
    },
  }),
  update,
)

router.delete('/:id', authorizeRoles('admin'), remove)

export default router
