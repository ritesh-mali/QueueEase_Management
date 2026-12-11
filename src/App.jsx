import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BrowseCentresPage from './pages/BrowseCentresPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import AppointmentConfirmationPage from './pages/AppointmentConfirmationPage';
import CustomerDashboardPage from './pages/CustomerDashboardPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import QueueTrackingPage from './pages/QueueTrackingPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminCentresPage from './pages/AdminCentresPage';
import AdminServicesPage from './pages/AdminServicesPage';
import AdminStaffPage from './pages/AdminStaffPage';
import StaffDashboardPage from './pages/StaffDashboardPage';
import StaffQueueManagementPage from './pages/StaffQueueManagementPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/centres" element={<BrowseCentresPage />} />
              <Route path="/book" element={<BookAppointmentPage />} />
              <Route path="/book/:centreId" element={<BookAppointmentPage />} />

              {/* Customer Routes */}
              <Route
                path="/customer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                    <CustomerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/appointments"
                element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                    <MyAppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/appointments/:id/confirmation"
                element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN', 'STAFF']}>
                    <AppointmentConfirmationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/queue-tracking"
                element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                    <QueueTrackingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/queue-tracking/:appointmentId"
                element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}>
                    <QueueTrackingPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/centres"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminCentresPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/services"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminServicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/staff"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminStaffPage />
                  </ProtectedRoute>
                }
              />

              {/* Staff Routes */}
              <Route
                path="/staff/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
                    <StaffDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/queues"
                element={
                  <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
                    <StaffQueueManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/staff/queues/:queueId"
                element={
                  <ProtectedRoute allowedRoles={['STAFF', 'ADMIN']}>
                    <StaffQueueManagementPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="footer">
            QueueEase – Smart Appointment &amp; Queue Management System · Built with Spring Boot 3,
            MySQL &amp; React
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
