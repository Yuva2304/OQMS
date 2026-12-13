// src/components/RequireRole.jsx
import React from "react";
import { Navigate } from "react-router-dom";

const RequireRole = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("access_token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  if (!token) return <Navigate to="/login" replace />;

  const isAllowed =
    (user.is_superuser && allowedRoles.includes("admin")) ||
    (user.is_staff && allowedRoles.includes("staff")) ||
    (!user.is_staff && allowedRoles.includes("user"));

  return isAllowed ? children : <Navigate to="/unauthorized" replace />;
};

export default RequireRole;
