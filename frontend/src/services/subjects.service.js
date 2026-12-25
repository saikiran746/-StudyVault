import api from './api.js'

export async function getSubjects(params = {}) {
  const response = await api.get('/subjects', { params })
  return response.data
}

export async function createSubject(payload) {
  const response = await api.post('/subjects', payload)
  return response.data
}

export async function updateSubject(id, payload) {
  const response = await api.put(`/subjects/${id}`, payload)
  return response.data
}

export async function deleteSubject(id) {
  const response = await api.delete(`/subjects/${id}`)
  return response.data
}
