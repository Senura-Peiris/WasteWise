
import React from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";


// ==========================================
// RESIDENT PAGES
// ==========================================

import Index from "./pages/index.jsx";
import LoginRegister from "./pages/LoginRegister.jsx";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Schedule from "./pages/Schedule";
import WasteCategories from "./pages/WasteCategories";
import CollectionUpdates from "./pages/CollectionUpdates";

// ==========================================
// ADMIN PAGES
// ==========================================

import AdminAuth from "./pages/AdminAuth";
import AdminRoute from "./components/AdminRoute";
import AdminDashboard from "./pages/AdminDashboard";
import AdminSchedules from "./pages/AdminSchedules";
import AdminUpdates from "./pages/AdminUpdates";
import AdminRequests from "./pages/AdminRequests";
import AdminVehicles from "./pages/AdminVehicles";

// ==========================================
// OWNER PAGES
// ==========================================

import OwnerAuth from "./pages/OwnerAuth";
import OwnerDashboard from "./pages/OwnerDashboard";
import OwnerRoute from "./components/OwnerRoute";

// ==========================================
// RESIDENT APPLICATION
// Port: 5173
// ==========================================

function ResidentApp() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />

      <Route
        path="/login"
        element={<LoginRegister />}
      />

      <Route
        path="/register"
        element={<LoginRegister />}
      />

      <Route
        path="/dashboard"
        element={<Dashboard />}
      />

      <Route
        path="/dashboard/profile"
        element={<Profile />}
      />

      <Route
        path="/dashboard/schedule"
        element={<Schedule />}
      />
      <Route
        path="/dashboard/categories"
        element={<WasteCategories />}
      />
      <Route
        path="/dashboard/updates"
        element={<CollectionUpdates />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

// ==========================================
// ADMIN APPLICATION
// Port: 5174
// ==========================================

function AdminApp() {
  return (
    <Routes>

      {/* ADMIN LOGIN */}

      <Route
        path="/"
        element={<Navigate to="/admin-login" replace />}
      />

      <Route
        path="/admin-login"
        element={<AdminAuth />}
      />

      {/* ADMIN DASHBOARD */}

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/vehicles"
        element={
          <AdminRoute>
            <AdminVehicles />
          </AdminRoute>
        }
      />

      {/* SCHEDULE MANAGEMENT */}

      <Route
        path="/admin/schedules"
        element={
          <AdminRoute>
            <AdminSchedules />
          </AdminRoute>
        }
      />

      {/* NOTIFICATION AND UPDATE MANAGEMENT */}

      <Route
        path="/admin/updates"
        element={
          <AdminRoute>
            <AdminUpdates />
          </AdminRoute>
        }
      />

      {/* ADMIN REQUEST MANAGEMENT */}

      <Route
        path="/admin/requests"
        element={
          <AdminRoute>
            <AdminRequests />
          </AdminRoute>
        }
      />

      {/* UNKNOWN ADMIN PAGE */}

      <Route
        path="*"
        element={<Navigate to="/admin-login" replace />}
      />

    </Routes>
  );
}

// ==========================================
// OWNER APPLICATION
// Port: 5175
// ==========================================

function OwnerApp() {
  return (
    <Routes>

      {/* OWNER LOGIN */}

      <Route
        path="/"
        element={<Navigate to="/owner-login" replace />}
      />

      <Route
        path="/owner-login"
        element={<OwnerAuth />}
      />

      {/* OWNER DASHBOARD */}

      <Route
        path="/owner"
        element={
          <OwnerRoute>
            <OwnerDashboard />
          </OwnerRoute>
        }
      />

      {/* UNKNOWN OWNER PAGE */}

      <Route
        path="*"
        element={<Navigate to="/owner-login" replace />}
      />

    </Routes>
  );
}

// ==========================================
// MAIN APPLICATION
// ==========================================


function App() {
  const currentPort = window.location.port;

  // Production deployment selection
  const portal = __WASTEWISE_PORTAL__;

  // Owner website
  if (portal === "owner" || currentPort === "5175") {
    return (
      <BrowserRouter>
        <OwnerApp />
      </BrowserRouter>
    );
  }

  // Admin website
  if (portal === "admin" || currentPort === "5174") {
    return (
      <BrowserRouter>
        <AdminApp />
      </BrowserRouter>
    );
  }

  // Resident website
  return (
    <BrowserRouter>
      <ResidentApp />
    </BrowserRouter>
  );
}

export default App;
