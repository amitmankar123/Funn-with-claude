import { Navigate, Route, Routes } from 'react-router-dom'
import SiteLayout from './layouts/SiteLayout'
import ProtectedRoute from './routes/ProtectedRoute'
import Landing from './pages/Landing'
import Programs from './pages/Programs'
import Plans from './pages/Plans'
import Register from './pages/Register'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import MyCard from './pages/MyCard'
import NotFound from './pages/NotFound'
import AdminDashboard from './pages/admin/AdminDashboard'

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Landing />} />
        <Route path="programs" element={<Navigate to="/programs/bulk" replace />} />
        <Route path="programs/:slug" element={<Programs />} />
        <Route path="plans" element={<Plans />} />
        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
        <Route path="admin/login" element={<Login admin />} />
        <Route path="dashboard" element={<ProtectedRoute role="CUSTOMER"><Dashboard /></ProtectedRoute>} />
        <Route path="my-card" element={<ProtectedRoute role="CUSTOMER"><MyCard /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin" element={<ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>} />
    </Routes>
  )
}
