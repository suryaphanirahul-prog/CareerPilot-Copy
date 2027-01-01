
import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import Applications from "./pages/Applications";
import Settings from "./pages/Settings";
import { ForgotPassword, ResetPassword } from "./pages/Password";
import Upgrade from "./pages/Upgrade";

function ProtectedRoute({ children }) {
  const user = localStorage.getItem("jobportal_user");

  return user ? children : <Navigate to="/" replace />;
}

function PublicRoute({ children }) {
  return localStorage.getItem("jobportal_user")
    ? <Navigate to="/dashboard" replace />
    : children;
}

export default function App() {
  useEffect(() => {
    const savedTheme = localStorage.getItem("careerpilot_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  return (
    <Routes>
      <Route
        path="/"
        element={<PublicRoute><Login /></PublicRoute>}
      />

      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot" element={<ForgotPassword />} />
      <Route path="/reset" element={<ResetPassword />} />
      <Route path="/upgrade" element={<ProtectedRoute><Upgrade /></ProtectedRoute>} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/jobs"
        element={
          <ProtectedRoute>
            <Jobs />
          </ProtectedRoute>
        }
      />

      <Route path="/applications" element={<ProtectedRoute><Applications /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
