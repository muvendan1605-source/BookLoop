import React from "react";
import { Link } from "react-router-dom";
export default function Logo({
  light = false
}) {
  return /*#__PURE__*/React.createElement(Link, {
    to: "/",
    className: "group flex items-center gap-2.5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-md shadow-brand-500/30 transition-transform group-hover:scale-105"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    className: "h-5 w-5 text-white",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.2,
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
  })), /*#__PURE__*/React.createElement("span", {
    className: "absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-accent-500 ring-2 ring-white"
  })), /*#__PURE__*/React.createElement("span", {
    className: `font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink-900"}`
  }, "Book", /*#__PURE__*/React.createElement("span", {
    className: "text-brand-600"
  }, "Loop")));
}
