import { sendError } from '../utils/apiResponse.js'
import { validateFields } from '../utils/validators.js'

export function validateRequest({ body, query, params } = {}) {
  return (req, res, next) => {
    const errors = []

    if (body) {
      errors.push(...validateFields(req.body, body))
    }

    if (query) {
      errors.push(...validateFields(req.query, query))
    }

    if (params) {
      errors.push(...validateFields(req.params, params))
    }

    if (errors.length > 0) {
      return sendError(res, {
        statusCode: 400,
        message: 'Validation failed',
        errors,
      })
    }

    return next()
  }
}
