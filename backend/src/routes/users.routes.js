import { Router } from 'express'
import { authenticateToken } from '../middleware/authenticateToken.js'
import { sendError } from '../utils/apiResponse.js'

const router = Router()

router.use(authenticateToken)

router.use((_req, res) =>
  sendError(res, { statusCode: 501, message: 'Users routes not implemented yet' }),
)

export default router
