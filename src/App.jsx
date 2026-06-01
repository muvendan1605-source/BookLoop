import React from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Browse from "./pages/Browse";
import BookDetails from "./pages/BookDetails";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import SellBook from "./pages/SellBook";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
function ScrollToTop() {
  const {
    pathname
  } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}
export default function App() {
  return /*#__PURE__*/React.createElement(BrowserRouter, null, /*#__PURE__*/React.createElement(AuthProvider, null, /*#__PURE__*/React.createElement(ToastProvider, null, /*#__PURE__*/React.createElement(ScrollToTop, null), /*#__PURE__*/React.createElement("div", {
    className: "flex min-h-screen flex-col"
  }, /*#__PURE__*/React.createElement(Navbar, null), /*#__PURE__*/React.createElement("main", {
    className: "flex-1"
  }, /*#__PURE__*/React.createElement(Routes, null, /*#__PURE__*/React.createElement(Route, {
    path: "/",
    element: /*#__PURE__*/React.createElement(Home, null)
  }), /*#__PURE__*/React.createElement(Route, {
    path: "/browse",
    element: /*#__PURE__*/React.createElement(Browse, null)
  }), /*#__PURE__*/React.createElement(Route, {
    path: "/book/:id",
    element: /*#__PURE__*/React.createElement(BookDetails, null)
  }), /*#__PURE__*/React.createElement(Route, {
    path: "/login",
    element: /*#__PURE__*/React.createElement(Login, null)
  }), /*#__PURE__*/React.createElement(Route, {
    path: "/signup",
    element: /*#__PURE__*/React.createElement(Signup, null)
  }), /*#__PURE__*/React.createElement(Route, {
    path: "/sell",
    element: /*#__PURE__*/React.createElement(ProtectedRoute, null, /*#__PURE__*/React.createElement(SellBook, null))
  }), /*#__PURE__*/React.createElement(Route, {
    path: "/dashboard",
    element: /*#__PURE__*/React.createElement(ProtectedRoute, null, /*#__PURE__*/React.createElement(Dashboard, null))
  }), /*#__PURE__*/React.createElement(Route, {
    path: "/profile",
    element: /*#__PURE__*/React.createElement(ProtectedRoute, null, /*#__PURE__*/React.createElement(Profile, null))
  }), /*#__PURE__*/React.createElement(Route, {
    path: "*",
    element: /*#__PURE__*/React.createElement(Home, null)
  }))), /*#__PURE__*/React.createElement(Footer, null)))));
}
