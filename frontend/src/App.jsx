import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import MainLayout from './layouts/MainLayout.jsx'
import StudentLayout from './layouts/StudentLayout.jsx'
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx'
import AdminNotesPage from './pages/admin/AdminNotesPage.jsx'
import AdminSubjectsPage from './pages/admin/AdminSubjectsPage.jsx'
import AdminUploadNotesPage from './pages/admin/AdminUploadNotesPage.jsx'
import AdminUsersPage from './pages/admin/AdminUsersPage.jsx'
import AdminLoginPage from './pages/AdminLoginPage.jsx'
import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import NotesPage from './pages/NotesPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ExploreNotesPage from './pages/student/ExploreNotesPage.jsx'
import MyNotesPage from './pages/student/MyNotesPage.jsx'
import NoteDetailsPage from './pages/student/NoteDetailsPage.jsx'
import StudentDashboardPage from './pages/student/StudentDashboardPage.jsx'
import UploadNotesPage from './pages/student/UploadNotesPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['student']} />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboardPage />} />
          <Route path="explore" element={<ExploreNotesPage />} />
          <Route path="upload" element={<UploadNotesPage />} />
          <Route path="my-notes" element={<MyNotesPage />} />
          <Route path="notes/:id" element={<NoteDetailsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="subjects" element={<AdminSubjectsPage />} />
          <Route path="upload" element={<AdminUploadNotesPage />} />
          <Route path="notes" element={<AdminNotesPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
