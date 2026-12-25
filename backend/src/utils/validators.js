const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isRequired(value) {
  if (value === undefined || value === null) {
    return false
  }
  if (typeof value === 'string') {
    return value.trim().length > 0
  }
  return true
}

export function isString(value) {
  return typeof value === 'string'
}

export function isEmail(value) {
  return typeof value === 'string' && EMAIL_PATTERN.test(value.trim())
}

export function hasMinLength(value, min) {
  return typeof value === 'string' && value.trim().length >= min
}

export function hasMaxLength(value, max) {
  return typeof value === 'string' && value.trim().length <= max
}

export function isNumeric(value) {
  if (value === '' || value === null || value === undefined) {
    return false
  }
  return !Number.isNaN(Number(value)) && Number.isFinite(Number(value))
}

export function isInAllowedValues(value, allowedValues = []) {
  return allowedValues.includes(value)
}

export function validateFields(source = {}, rules = {}) {
  const errors = []

  for (const [field, rule] of Object.entries(rules)) {
    const value = source?.[field]

    if (rule.required && !isRequired(value)) {
      errors.push({ field, message: `${field} is required` })
      continue
    }

    if (!isRequired(value)) {
      continue
    }

    if (rule.type === 'string' && !isString(value)) {
      errors.push({ field, message: `${field} must be a string` })
      continue
    }

    if (rule.type === 'email' && !isEmail(value)) {
      errors.push({ field, message: `${field} must be a valid email address` })
      continue
    }

    if (rule.type === 'number' && !isNumeric(value)) {
      errors.push({ field, message: `${field} must be a valid number` })
      continue
    }

    if (typeof rule.minLength === 'number' && !hasMinLength(String(value), rule.minLength)) {
      errors.push({
        field,
        message: `${field} must be at least ${rule.minLength} characters`,
      })
    }

    if (typeof rule.maxLength === 'number' && !hasMaxLength(String(value), rule.maxLength)) {
      errors.push({
        field,
        message: `${field} must be at most ${rule.maxLength} characters`,
      })
    }

    if (Array.isArray(rule.allowedValues) && !isInAllowedValues(value, rule.allowedValues)) {
      errors.push({
        field,
        message: `${field} must be one of: ${rule.allowedValues.join(', ')}`,
      })
    }
  }

  return errors
}
