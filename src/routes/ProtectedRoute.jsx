import React, { useRef } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { pushAuthMessage } from "../services/authSession.js";

export default function ProtectedRoute({ children, message = "Please log in to continue." }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const hasPushedRef = useRef(false);

  if (!isAuthenticated && !hasPushedRef.current) {
    pushAuthMessage(message);
    hasPushedRef.current = true;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
