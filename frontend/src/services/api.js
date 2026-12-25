import axios from 'axios'

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
export const TOKEN_STORAGE_KEY = 'studyvault_token'

const api = axios.create({
  baseURL: configuredBaseUrl.replace(/\/+$/, ''),
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    if (status === 401) {
      window.dispatchEvent(new CustomEvent('studyvault:unauthorized'))
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.'

    const normalizedError = new Error(message)
    normalizedError.status = status
    normalizedError.errors = error.response?.data?.errors || []
    return Promise.reject(normalizedError)
  },
)

export default api
