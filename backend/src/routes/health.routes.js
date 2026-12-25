import { Router } from 'express'
import {
  getDatabaseHealth,
  getHealth,
  getMongoHealth,
} from '../controllers/health.controller.js'

const router = Router()

router.get('/', getHealth)
router.get('/database', getDatabaseHealth)
router.get('/mongodb', getMongoHealth)

export default router
