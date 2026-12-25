import DashboardLayout from './DashboardLayout.jsx'

const STUDENT_NAV_ITEMS = [
  { label: 'Dashboard', to: '/student/dashboard', icon: 'home' },
  { label: 'Explore Notes', to: '/student/explore', icon: 'search' },
  { label: 'Upload Notes', to: '/student/upload', icon: 'upload' },
  { label: 'My Notes', to: '/student/my-notes', icon: 'folder' },
]

export default function StudentLayout() {
  return (
    <DashboardLayout
      navItems={STUDENT_NAV_ITEMS}
      roleLabel="Student Portal"
      switchTo="/admin/dashboard"
      switchLabel="Switch to Admin"
      userName="Student Preview"
      userInitials="ST"
    />
  )
}
