import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import NotFound from "scenes/notfound";

// Redirects to /login without a token. With `roles`, users without a matching role see a 403 page.
// This is only a UI guard - the API enforces access on the server.
const ProtectedRoute = ({ roles }) => {
  const { token, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!token) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user?.role)) return <NotFound variant="forbidden" />;
  return <Outlet />;
};

export default ProtectedRoute;
