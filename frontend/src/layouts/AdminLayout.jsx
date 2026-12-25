import DashboardLayout from './DashboardLayout.jsx'

const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: 'home' },
  { label: 'Users', to: '/admin/users', icon: 'users' },
  { label: 'Subjects', to: '/admin/subjects', icon: 'bookOpen' },
  { label: 'Notes Management', to: '/admin/notes', icon: 'document' },
]

export default function AdminLayout() {
  return (
    <DashboardLayout
      navItems={ADMIN_NAV_ITEMS}
      roleLabel="Admin Console"
      switchTo="/student/dashboard"
      switchLabel="Switch to Student"
      userName="Admin Preview"
      userInitials="AD"
    />
  )
}
