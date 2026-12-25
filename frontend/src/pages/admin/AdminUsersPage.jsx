import { useCallback, useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  PageHeader,
  Select,
  Toast,
} from '../../components/ui/index.js'
import {
  deleteAdminUser,
  getAdminUsers,
  updateAdminUserStatus,
} from '../../services/admin.service.js'

const ROLE_OPTIONS = [
  { value: 'student', label: 'Student' },
  { value: 'admin', label: 'Admin' },
]

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingUser, setDeletingUser] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  const loadUsers = useCallback(async () => {
    try {
      const res = await getAdminUsers({
        q: searchQuery.trim() || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        limit: 50,
      })
      setUsers(res.data?.items || [])
      setError('')
    } catch (err) {
      setError(err.message || 'Failed to load users.')
    } finally {
      setLoading(false)
    }
  }, [searchQuery, roleFilter, statusFilter])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === 'active' ? 'inactive' : 'active'
    try {
      await updateAdminUserStatus(user.id, nextStatus)
      setToastMessage(`${user.full_name} marked as ${nextStatus}.`)
      loadUsers()
    } catch (err) {
      setToastMessage(err.message || 'Failed to update user status.')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingUser) return
    try {
      await deleteAdminUser(deletingUser.id)
      setDeletingUser(null)
      setToastMessage('User deleted successfully.')
      loadUsers()
    } catch (err) {
      setToastMessage(err.message || 'Failed to delete user.')
      setDeletingUser(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Users"
        subtitle="Manage registered students and administrators."
      />

      <Card>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            name="userSearch"
            label="Search users"
            placeholder="Name, email, or student ID..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <Select
            name="roleFilter"
            label="Role"
            placeholder="All roles"
            options={ROLE_OPTIONS}
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
          />
          <Select
            name="statusFilter"
            label="Status"
            placeholder="All statuses"
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          />
        </div>
      </Card>

      {error ? (
        <Card className="border-rose-200 bg-rose-50 text-sm text-rose-700">{error}</Card>
      ) : loading ? (
        <Card className="text-sm text-slate-500">Loading users...</Card>
      ) : (
        <Card padding="none" className="overflow-hidden">
          {users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Student ID</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{user.full_name}</p>
                        <p className="text-xs text-slate-500">{user.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone={user.role === 'admin' ? 'brand' : 'neutral'}>
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{user.student_id || '—'}</td>
                      <td className="px-5 py-3.5">
                        <Badge tone={user.status === 'active' ? 'success' : 'neutral'}>
                          {user.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleStatus(user)}
                          >
                            {user.status === 'active' ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeletingUser(user)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-slate-800">No matching users found</p>
            </div>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deletingUser)}
        title="Delete User Account?"
        message={`Are you sure you want to permanently delete "${deletingUser?.full_name || ''}"?`}
        onCancel={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
      />

      <Toast message={toastMessage} onClose={() => setToastMessage('')} />
    </div>
  )
}
