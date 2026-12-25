import { env } from './env.js'

export const corsOptions = {
  origin(origin, callback) {
    // Allow same-origin and server-to-server requests that have no Origin header.
    if (!origin || env.clientOrigins.includes(origin)) {
      callback(null, true)
      return
    }

    const error = new Error('Origin is not allowed by CORS policy.')
    error.status = 403
    callback(error)
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}
