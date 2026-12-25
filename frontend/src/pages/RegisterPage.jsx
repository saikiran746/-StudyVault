import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Input } from '../components/ui/index.js'
import { useAuth } from '../context/AuthContext.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    studentId: '',
    collegeName: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    setApiError('')
  }

  const validate = () => {
    const nextErrors = {}

    if (!formData.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.'
    }

    if (!formData.email.trim()) {
      nextErrors.email = 'Email address is required.'
    } else if (!EMAIL_PATTERN.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!formData.studentId.trim()) {
      nextErrors.studentId = 'Student ID is required.'
    }

    if (!formData.collegeName.trim()) {
      nextErrors.collegeName = 'College name is required.'
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required.'
    } else if (formData.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.'
    } else if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    if (!formData.acceptTerms) {
      nextErrors.acceptTerms = 'You must accept the terms and conditions.'
    }

    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validate()

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setApiError('')
      return
    }

    setErrors({})
    setApiError('')
    setSubmitting(true)

    try {
      await register({
        full_name: formData.fullName.trim(),
        email: formData.email.trim(),
        student_id: formData.studentId.trim(),
        college_name: formData.collegeName.trim(),
        password: formData.password,
        confirm_password: formData.confirmPassword,
      })
      navigate('/login', { replace: true })
    } catch (error) {
      setApiError(error.message || 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-7xl items-center justify-center px-6 py-12 lg:px-8">
      <div className="w-full max-w-xl space-y-6">
        <div className="text-center">
          <Badge tone="brand">Create Account</Badge>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
            Start your StudyVault
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Organize lecture notes, course materials, and revision guides in one place.
          </p>
        </div>

        <Card padding="lg" className="shadow-card">
          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="register-fullName"
                name="fullName"
                label="Full name"
                placeholder="Alex Johnson"
                autoComplete="name"
                value={formData.fullName}
                onChange={handleChange}
                error={errors.fullName}
                required
              />
              <Input
                id="register-email"
                name="email"
                type="email"
                label="Email address"
                placeholder="alex@university.edu"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="register-studentId"
                name="studentId"
                label="Student ID"
                placeholder="STU-2026-0142"
                value={formData.studentId}
                onChange={handleChange}
                error={errors.studentId}
                required
              />
              <Input
                id="register-collegeName"
                name="collegeName"
                label="College name"
                placeholder="State University"
                value={formData.collegeName}
                onChange={handleChange}
                error={errors.collegeName}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="register-password"
                name="password"
                type="password"
                label="Password"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                required
              />
              <Input
                id="register-confirmPassword"
                name="confirmPassword"
                type="password"
                label="Confirm password"
                placeholder="Re-enter password"
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="flex items-start gap-2.5 text-sm text-slate-600">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span>
                  I agree to the{' '}
                  <a
                    href="#terms"
                    onClick={(event) => event.preventDefault()}
                    className="font-semibold text-brand-600 hover:text-brand-700"
                  >
                    Terms and Conditions
                  </a>{' '}
                  for using StudyVault.
                </span>
              </label>
              {errors.acceptTerms ? (
                <p className="text-xs font-medium text-rose-600">{errors.acceptTerms}</p>
              ) : null}
            </div>

            {apiError ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {apiError}
              </div>
            ) : null}

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </section>
  )
}
