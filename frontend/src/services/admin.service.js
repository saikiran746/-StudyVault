import api from './api.js'

export async function getAdminDashboard() {
  const response = await api.get('/admin/dashboard')
  return response.data
}

export async function getAdminUsers(params = {}) {
  const response = await api.get('/admin/users', { params })
  return response.data
}

export async function getAdminUserById(id) {
  const response = await api.get(`/admin/users/${id}`)
  return response.data
}

export async function updateAdminUserStatus(id, status) {
  const response = await api.patch(`/admin/users/${id}/status`, { status })
  return response.data
}

export async function deleteAdminUser(id) {
  const response = await api.delete(`/admin/users/${id}`)
  return response.data
}

export async function getAdminNotes(params = {}) {
  const response = await api.get('/admin/notes', { params })
  return response.data
}

export async function getPendingAdminNotes(params = {}) {
  const response = await api.get('/admin/notes/pending', { params })
  return response.data
}

export async function moderateNoteStatus(id, payload) {
  const response = await api.patch(`/admin/notes/${id}/status`, payload)
  return response.data
}

export async function uploadAdminNote(formData, onUploadProgress) {
  const response = await api.post('/admin/notes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  })
  return response.data
}
