import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Layout from "../layout/Layout";
import AuthService from "../services/authService";

type Role = "admin" | "supervisor" | "telecaller";

interface RoleLayoutProps {
  allowedRoles?: string[];
}

const RoleLayout: React.FC<RoleLayoutProps> = ({ allowedRoles }) => {
  const authData = AuthService.getAuthData();
  const isAuthenticated = AuthService.isAuthenticated();
  const location = useLocation();

  // If unauthenticated or role not in allowed list
  const notAllowed =
    !isAuthenticated ||
    (allowedRoles && !allowedRoles.includes(authData.role as Role));

  if (notAllowed) {
    // Avoid loop: only navigate if we're not already on login
    if (location.pathname !== "/login") {
      return <Navigate to="/login" replace />;
    }
    return null; // Let login page render
  }

  return (
    <Layout role={authData.role as Role}>
      <Outlet />
    </Layout>
  );
};

export default RoleLayout;
