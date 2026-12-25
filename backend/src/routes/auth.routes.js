import { Router } from 'express'
import { getMe, login, register } from '../controllers/auth.controller.js'
import { authenticateToken } from '../middleware/authenticateToken.js'
import { validateRequest } from '../middleware/validateRequest.js'

const router = Router()

router.post(
  '/register',
  validateRequest({
    body: {
      full_name: { required: true, type: 'string', minLength: 2, maxLength: 100 },
      email: { required: true, type: 'email', maxLength: 150 },
      student_id: { required: true, type: 'string', minLength: 2, maxLength: 50 },
      college_name: { required: true, type: 'string', minLength: 2, maxLength: 150 },
      password: { required: true, type: 'string', minLength: 8, maxLength: 128 },
      confirm_password: { required: true, type: 'string', minLength: 8, maxLength: 128 },
    },
  }),
  register,
)

router.post(
  '/login',
  validateRequest({
    body: {
      email: { required: true, type: 'email', maxLength: 150 },
      password: { required: true, type: 'string', minLength: 1, maxLength: 128 },
    },
  }),
  login,
)

router.get('/me', authenticateToken, getMe)

export default router
