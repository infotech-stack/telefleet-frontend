// src/App.tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import RoleLayout from "./components/RoleLayout";
import AuthService from "./services/authService";

// --- Lazy-loaded Pages ---
const LoginForm = lazy(() => import("./pages/Login/LoginForm"));
const UserAddForm = lazy(() => import("./pages/Admin/Users/AddUser"));
const Telecaller = lazy(() => import("./pages/Telecaller/Telecaller"));
const UsersView = lazy(() => import("./pages/Admin/Users/ViewUser"));
const ProfileDetails = lazy(() => import("./pages/Topbar/ProfileDetails"));
const Dashboard = lazy(() => import("./pages/Admin/Dashboard"));
const LeadsList = lazy(() => import("./pages/Admin/Leads/Leads"));
const TelecallerLeads = lazy(() => import("./pages/Telecaller/AssignedLeads"));
const CallHistory = lazy(() => import("./pages/Admin/CallHistory"));
const AnalyticsDashboard = lazy(() => import("./pages/Admin/AnalyticsDashboard"));
const DailyReport = lazy(() => import("./pages/Telecaller/DailyReport"));
const SupervisorReports = lazy(() => import("./pages/Supervisor/Reports"));

// --- Small redirect helpers ---
const RedirectToRoleDashboard = () => {
  const { role } = AuthService.getAuthData() || {};
  return <Navigate to={`/${role?.toLowerCase()}/dashboard`} replace />;
};

const RedirectToLogin = () => <Navigate to="/login" replace />;

const App = () => {
  const authData = AuthService.getAuthData();
  const isLoggedIn = AuthService.isAuthenticated();

  return (
    <Router>
      {/* Suspense fallback (loading screen while lazy pages load) */}
      <Suspense fallback={<div className="p-6 text-center">Loading...</div>}>
        <Routes>
          {/* ---------- Public Login Route ---------- */}
          <Route
            path="/login"
            element={
              isLoggedIn && authData?.role
                ? <RedirectToRoleDashboard />
                : <LoginForm />
            }
          />

          {/* ---------- Admin Routes ---------- */}
          <Route path="/admin" element={<RoleLayout allowedRoles={["admin"]} />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="userview" element={<UsersView />} />
            <Route path="adduser" element={<UserAddForm />} />
            <Route path="leads" element={<LeadsList />} />
            <Route path="call" element={<CallHistory />} />
            <Route path="profile" element={<ProfileDetails />} />
            <Route path="reports" element={<AnalyticsDashboard />} />
          </Route>

          {/* ---------- Supervisor Routes ---------- */}
          <Route path="/supervisor" element={<RoleLayout allowedRoles={["supervisor"]} />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="leads" element={<LeadsList />} />
            <Route path="call" element={<CallHistory />} />
            <Route path="profile" element={<ProfileDetails />} />
            <Route path="reports" element={<SupervisorReports />} />
          </Route>

          {/* ---------- Telecaller Routes ---------- */}
          <Route path="/telecaller" element={<RoleLayout allowedRoles={["telecaller"]} />}>
            <Route path="dashboard" element={<Telecaller />} />
            <Route path="profile" element={<ProfileDetails />} />
            <Route path="leads" element={<TelecallerLeads />} />
            <Route path="callhistory" element={<CallHistory />} />
            <Route path="reports" element={<DailyReport />} />
          </Route>

          {/* ---------- Default Redirect ---------- */}
          <Route
            path="/"
            element={isLoggedIn ? <RedirectToRoleDashboard /> : <RedirectToLogin />}
          />

          {/* ---------- Fallback ---------- */}
          <Route
            path="*"
            element={isLoggedIn ? <RedirectToRoleDashboard /> : <RedirectToLogin />}
          />
        </Routes>
      </Suspense>
    </Router>
  );
};

export default App;
