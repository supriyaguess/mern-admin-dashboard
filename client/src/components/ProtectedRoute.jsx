import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

// Redirects to /login without a token; with `roles`, also checks the user's role.
// This is only a UI guard - the API enforces access on the server.
const ProtectedRoute = ({ roles }) => {
  const { token, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!token) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

export default ProtectedRoute;
