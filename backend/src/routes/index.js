import { Router } from 'express'
import adminRoutes from './admin.routes.js'
import authRoutes from './auth.routes.js'
import healthRoutes from './health.routes.js'
import notesRoutes from './notes.routes.js'
import subjectsRoutes from './subjects.routes.js'
import usersRoutes from './users.routes.js'

const router = Router()

router.use('/health', healthRoutes)
router.use('/auth', authRoutes)
router.use('/users', usersRoutes)
router.use('/subjects', subjectsRoutes)
router.use('/notes', notesRoutes)
router.use('/admin', adminRoutes)

export default router
