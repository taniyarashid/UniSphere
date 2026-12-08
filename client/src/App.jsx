
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { getStudent } from './auth'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Resources from './pages/Resources'
import Upload from './pages/Upload'
import AdminReview from './pages/AdminReview'
import SavedResources from './pages/SavedResources'
import Guidance from './pages/Guidance'
import Reviews from './pages/Reviews'
import Complaints from './pages/Complaints'
import AdminComplaints from './pages/AdminComplaints'
import SuperAdminDashboard from './pages/SuperAdminDashboard'

import Layout from './components/Layout'

function DashboardRoute() {
  const student = getStudent()

  if (student?.role === 'super_admin') {
    return <Navigate to="/super-admin" replace />
  }

  return <Dashboard />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardRoute />} />
          <Route path="/super-admin" element={<SuperAdminDashboard />} />

          <Route path="/resources" element={<Resources />} />
          <Route path="/saved" element={<SavedResources />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/admin/review" element={<AdminReview />} />
          <Route path="/admin/complaints" element={<AdminComplaints />} />
          <Route path="/guidance" element={<Guidance />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/complaints" element={<Complaints />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
