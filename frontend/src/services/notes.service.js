import api from './api.js'

export async function getApprovedNotes(params = {}) {
  const response = await api.get('/notes', { params })
  return response.data
}

export async function getMyNotes(params = {}) {
  const response = await api.get('/notes/my', { params })
  return response.data
}

export async function getNoteById(id) {
  const response = await api.get(`/notes/${id}`)
  return response.data
}

export async function createNote(payload) {
  const response = await api.post('/notes', payload)
  return response.data
}

export async function uploadNoteFile(id, file, onUploadProgress) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post(`/notes/${id}/file`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  })
  return response.data
}

export async function updateNote(id, payload) {
  const response = await api.put(`/notes/${id}`, payload)
  return response.data
}

export async function deleteNote(id) {
  const response = await api.delete(`/notes/${id}`)
  return response.data
}

export async function downloadNoteFile(id, fallbackName = 'document') {
  const response = await api.get(`/notes/${id}/download`, {
    responseType: 'blob',
  })

  const disposition = response.headers['content-disposition'] || ''
  const match = disposition.match(/filename="?([^"]+)"?/i)
  const fileName = match?.[1] || fallbackName

  const url = window.URL.createObjectURL(response.data)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', fileName)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}
