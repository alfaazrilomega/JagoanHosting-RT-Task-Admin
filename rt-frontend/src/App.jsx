import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from './store/authStore'
import Login from './pages/Login'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import HouseList from './pages/houses/HouseList'
import HouseDetail from './pages/houses/HouseDetail'
import ResidentList from './pages/residents/ResidentList'
import BillingPage from './pages/billing/BillingPage'
import PaymentPage from './pages/payments/PaymentPage'
import ExpensePage from './pages/expenses/ExpensePage'
import ReportPage from './pages/reports/ReportPage'

function RequireAuth({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function App() {
  const { fetchMe, isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (isAuthenticated) fetchMe()
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"   element={<Dashboard />} />
          <Route path="houses"      element={<HouseList />} />
          <Route path="houses/:id"  element={<HouseDetail />} />
          <Route path="residents"   element={<ResidentList />} />
          <Route path="billing"     element={<BillingPage />} />
          <Route path="payments"    element={<PaymentPage />} />
          <Route path="expenses"    element={<ExpensePage />} />
          <Route path="reports"     element={<ReportPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
