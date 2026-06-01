import React from "react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";
const links = [{
  to: "/",
  label: "Home"
}, {
  to: "/browse",
  label: "Browse"
}, {
  to: "/sell",
  label: "Sell a Book"
}];
export default function Navbar() {
  const {
    user,
    logout
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [location.pathname]);
  const initials = user?.name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
  return /*#__PURE__*/React.createElement("header", {
    className: `sticky top-0 z-50 transition-all duration-300 ${scrolled ? "glass border-b border-ink-100 shadow-sm" : "bg-transparent"}`
  }, /*#__PURE__*/React.createElement("nav", {
    className: "mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement(Logo, null), /*#__PURE__*/React.createElement("div", {
    className: "hidden items-center gap-1 md:flex"
  }, links.map(l => /*#__PURE__*/React.createElement(NavLink, {
    key: l.to,
    to: l.to,
    className: ({
      isActive
    }) => `rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${isActive ? "text-brand-600" : "text-ink-700 hover:text-brand-600"}`
  }, l.label))), /*#__PURE__*/React.createElement("div", {
    className: "hidden items-center gap-3 md:flex"
  }, user ? /*#__PURE__*/React.createElement("div", {
    className: "relative"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setMenu(m => !m),
    className: "flex items-center gap-2 rounded-full border border-ink-100 bg-white py-1 pl-1 pr-3 shadow-sm transition hover:shadow-md"
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white"
  }, initials), /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-semibold text-ink-800"
  }, user.name.split(" ")[0]), /*#__PURE__*/React.createElement("svg", {
    className: "h-4 w-4 text-ink-700",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2
  }, /*#__PURE__*/React.createElement("path", {
    d: "m6 9 6 6 6-6"
  }))), menu && /*#__PURE__*/React.createElement("div", {
    className: "animate-float-up absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-ink-100 bg-white p-1.5 shadow-xl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "px-3 py-2"
  }, /*#__PURE__*/React.createElement("p", {
    className: "truncate text-sm font-bold text-ink-900"
  }, user.name), /*#__PURE__*/React.createElement("p", {
    className: "truncate text-xs text-ink-700"
  }, user.email)), /*#__PURE__*/React.createElement("div", {
    className: "my-1 h-px bg-ink-100"
  }), /*#__PURE__*/React.createElement(MenuItem, {
    to: "/dashboard",
    onClick: () => setMenu(false)
  }, "Dashboard"), /*#__PURE__*/React.createElement(MenuItem, {
    to: "/dashboard?tab=wishlist",
    onClick: () => setMenu(false)
  }, "My Wishlist"), /*#__PURE__*/React.createElement(MenuItem, {
    to: "/profile",
    onClick: () => setMenu(false)
  }, "Profile Settings"), /*#__PURE__*/React.createElement("div", {
    className: "my-1 h-px bg-ink-100"
  }), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      logout();
      navigate("/");
    },
    className: "w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
  }, "Log out"))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Link, {
    to: "/login",
    className: "rounded-lg px-4 py-2 text-sm font-semibold text-ink-800 transition hover:text-brand-600"
  }, "Log in"), /*#__PURE__*/React.createElement(Link, {
    to: "/signup",
    className: "rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-brand-500/30 transition hover:bg-brand-700"
  }, "Get Started"))), /*#__PURE__*/React.createElement("button", {
    onClick: () => setOpen(o => !o),
    className: "rounded-lg p-2 text-ink-800 md:hidden",
    "aria-label": "Menu"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "h-6 w-6",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2
  }, open ? /*#__PURE__*/React.createElement("path", {
    d: "M18 6 6 18M6 6l12 12"
  }) : /*#__PURE__*/React.createElement("path", {
    d: "M4 6h16M4 12h16M4 18h16"
  })))), open && /*#__PURE__*/React.createElement("div", {
    className: "animate-float-up border-t border-ink-100 bg-white px-4 py-4 md:hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col gap-1"
  }, links.map(l => /*#__PURE__*/React.createElement(NavLink, {
    key: l.to,
    to: l.to,
    className: ({
      isActive
    }) => `rounded-lg px-4 py-3 text-sm font-semibold ${isActive ? "bg-brand-50 text-brand-600" : "text-ink-800"}`
  }, l.label)), /*#__PURE__*/React.createElement("div", {
    className: "my-2 h-px bg-ink-100"
  }), user ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(NavLink, {
    to: "/dashboard",
    className: "rounded-lg px-4 py-3 text-sm font-semibold text-ink-800"
  }, "Dashboard"), /*#__PURE__*/React.createElement(NavLink, {
    to: "/profile",
    className: "rounded-lg px-4 py-3 text-sm font-semibold text-ink-800"
  }, "Profile"), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      logout();
      navigate("/");
    },
    className: "rounded-lg px-4 py-3 text-left text-sm font-semibold text-rose-600"
  }, "Log out")) : /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, /*#__PURE__*/React.createElement(Link, {
    to: "/login",
    className: "flex-1 rounded-lg border border-ink-200 px-4 py-2.5 text-center text-sm font-semibold text-ink-800"
  }, "Log in"), /*#__PURE__*/React.createElement(Link, {
    to: "/signup",
    className: "flex-1 rounded-lg bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
  }, "Get Started")))));
}
function MenuItem({
  to,
  children,
  onClick
}) {
  return /*#__PURE__*/React.createElement(Link, {
    to: to,
    onClick: onClick,
    className: "block rounded-lg px-3 py-2 text-sm font-semibold text-ink-800 hover:bg-ink-50"
  }, children);
}
