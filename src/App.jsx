import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import { setLogoutCallback } from "./services/api";

// Public pages
import LandingPage from "./pages/landing/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";

// User pages
import Dashboard from "./pages/Dashboard";
import Schedules from "./pages/Schedules";
import MySchedules from "./pages/user/MySchedules";
import BookTicket from "./pages/BookTicket";
import Tickets from "./pages/Tickets";
import TicketDetail from "./pages/TicketDetail";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminSchedules from "./pages/admin/AdminSchedules";
import CreateSchedule from "./pages/admin/CreateSchedule";
import EditSchedule from "./pages/admin/EditSchedule";
import AdminScheduleDetail from "./pages/admin/AdminScheduleDetail";
import AdminTickets from "./pages/admin/AdminTickets";
import AdminTicketDetail from "./pages/admin/AdminTicketDetail";
import AdminPayments from "./pages/admin/AdminPayments";
import PaymentVerification from "./pages/admin/PaymentVerification";
import AdminUsers from "./pages/AdminUsers";

// Staff pages
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffTicketValidation from "./pages/staff/StaffTicketValidation";
import StaffSchedules from "./pages/staff/StaffSchedules";

// Component that sets up the logout callback
function AppContent() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    // Set up the logout callback for API interceptor
    setLogoutCallback(() => {
      logout();
      navigate("/login", { replace: true });
    });
  }, [navigate, logout]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes with layout */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  {/* User routes */}
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/schedules" element={<Schedules />} />
                  <Route path="/my-schedules" element={<MySchedules />} />
                  <Route
                    path="/schedules/:scheduleId/book"
                    element={<BookTicket />}
                  />
                  <Route path="/tickets" element={<Tickets />} />
                  <Route path="/tickets/:id" element={<TicketDetail />} />

                  {/* Admin routes */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/analytics"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminAnalytics />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/schedules"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminSchedules />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/schedules/new"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <CreateSchedule />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/schedules/:id"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminScheduleDetail />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/schedules/:id/edit"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <EditSchedule />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/tickets"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminTickets />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/tickets/:id"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminTicketDetail />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/payments"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminPayments />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/payment-verification"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <PaymentVerification />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/users"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminUsers />
                      </ProtectedRoute>
                    }
                  />

                  {/* Staff routes */}
                  <Route
                    path="/staff/dashboard"
                    element={
                      <ProtectedRoute requiredRole="petugas">
                        <StaffDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/staff/validate"
                    element={
                      <ProtectedRoute requiredRole="petugas">
                        <StaffTicketValidation />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/staff/schedules"
                    element={
                      <ProtectedRoute requiredRole="petugas">
                        <StaffSchedules />
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
