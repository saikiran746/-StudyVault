import { sendError } from '../utils/apiResponse.js'

// Express identifies error handlers by their four parameters, so `next` stays.
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) {
    next(error)
    return
  }

  const statusCode =
    Number.isInteger(error.status) && error.status >= 400 && error.status < 600
      ? error.status
      : 500

  if (statusCode >= 500) {
    console.error(error)
  }

  return sendError(res, {
    statusCode,
    message: statusCode >= 500 ? 'Internal server error' : error.message,
  })
}
