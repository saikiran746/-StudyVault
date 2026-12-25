import api from './api.js'

export async function fetchBackendHealth(signal) {
  const response = await api.get('/health', { signal })
  return response.data
}
