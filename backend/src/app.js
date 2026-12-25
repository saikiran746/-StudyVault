import cors from 'cors'
import express from 'express'
import { corsOptions } from './config/cors.js'
import { errorHandler } from './middleware/errorHandler.js'
import { notFound } from './middleware/notFound.js'
import apiRoutes from './routes/index.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.use(cors(corsOptions))
  app.use(express.json({ limit: '1mb' }))
  app.use(express.urlencoded({ extended: true, limit: '1mb' }))

  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'StudyVault API',
      health: '/api/health',
    })
  })

  app.use('/api', apiRoutes)
  app.use(notFound)
  app.use(errorHandler)

  return app
}
