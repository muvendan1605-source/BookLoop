import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function ProtectedRoute({
  children
}) {
  const {
    user,
    loading
  } = useAuth();
  const location = useLocation();
  if (loading) {
    return /*#__PURE__*/React.createElement("div", {
      className: "flex min-h-[60vh] items-center justify-center"
    }, /*#__PURE__*/React.createElement("div", {
      className: "h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600"
    }));
  }
  if (!user) {
    return /*#__PURE__*/React.createElement(Navigate, {
      to: "/login",
      state: {
        from: location.pathname
      },
      replace: true
    });
  }
  return /*#__PURE__*/React.createElement(React.Fragment, null, children);
}
