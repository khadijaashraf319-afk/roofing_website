import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Landing from "./pages/Landing";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AuthCallback from "./pages/AuthCallback";
import { adminAuth, googleAuth } from "./services/api";
import "./App.css";

const ProtectedAdminRoute = ({ children }) => {
  const location = useLocation();
  // 'null' = checking, 'true' = allowed, 'false' = denied
  const [state, setState] = useState(location.state?.user ? 'true' : null);

  useEffect(() => {
    if (state === 'true') return;

    // If returning from OAuth callback, let the callback route handle it.
    if (window.location.hash?.includes('session_id=')) {
      return;
    }

    (async () => {
      try {
        const me = await googleAuth.me();
        if (me.is_admin) {
          setState('true');
          return;
        }
      } catch (e) {
        // fall through
      }
      // Legacy JWT
      if (adminAuth.isAuthenticated()) {
        setState('true');
        return;
      }
      setState('false');
    })();
  }, [state]);

  if (state === null) {
    return (
      <div className="min-h-screen bg-[#1A1A1A] flex items-center justify-center">
        <div className="text-white/60">Loading...</div>
      </div>
    );
  }
  if (state === 'false') return <Navigate to="/admin/login" replace />;
  return children;
};

function AppRouter() {
  const location = useLocation();
  // Detect session_id in URL fragment - render AuthCallback so it can process
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/callback" element={<AuthCallback />} />
      <Route
        path="/admin"
        element={
          <ProtectedAdminRoute>
            <AdminDashboard />
          </ProtectedAdminRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </div>
  );
}

export default App;
