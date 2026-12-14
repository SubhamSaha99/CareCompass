import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { AuthProvider } from '@/features/auth/AuthContext'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { SignInPage } from '@/features/auth/SignInPage'
import { DashboardDoctorsPage } from '@/features/dashboard/DashboardDoctorsPage'
import { DashboardOverviewPage } from '@/features/dashboard/DashboardOverviewPage'
import { DashboardProfilePage } from '@/features/dashboard/DashboardProfilePage'
import { DashboardShell } from '@/features/dashboard/DashboardShell'
import { LandingPage } from '@/features/landing/LandingPage'

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/signin" element={<SignInPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverviewPage />} />
            <Route path="doctors" element={<DashboardDoctorsPage />} />
            <Route path="profile" element={<DashboardProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
