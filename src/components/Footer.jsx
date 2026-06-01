import React from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import { CATEGORIES } from "../lib/categories";
export default function Footer() {
  return /*#__PURE__*/React.createElement("footer", {
    id: "about",
    className: "mt-20 bg-ink-900 text-ink-100"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid gap-10 md:grid-cols-2 lg:grid-cols-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, /*#__PURE__*/React.createElement(Logo, {
    light: true
  }), /*#__PURE__*/React.createElement("p", {
    className: "max-w-xs text-sm leading-relaxed text-ink-100/70"
  }, "BookLoop is a community marketplace to give pre-loved books a second life. Buy affordable reads, sell what you've finished, and connect with fellow readers near you."), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, ["Twitter", "Instagram", "Facebook"].map(s => /*#__PURE__*/React.createElement("a", {
    key: s,
    href: "#",
    className: "flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-xs font-semibold transition hover:bg-brand-600",
    "aria-label": s
  }, s[0])))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "mb-4 text-sm font-bold uppercase tracking-wider text-white"
  }, "Explore"), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-2.5 text-sm text-ink-100/70"
  }, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement(Link, {
    to: "/browse",
    className: "hover:text-white"
  }, "Browse books")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement(Link, {
    to: "/sell",
    className: "hover:text-white"
  }, "Sell a book")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement(Link, {
    to: "/dashboard",
    className: "hover:text-white"
  }, "My dashboard")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement(Link, {
    to: "/signup",
    className: "hover:text-white"
  }, "Create account")))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "mb-4 text-sm font-bold uppercase tracking-wider text-white"
  }, "Categories"), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-2.5 text-sm text-ink-100/70"
  }, CATEGORIES.slice(0, 5).map(c => /*#__PURE__*/React.createElement("li", {
    key: c.id
  }, /*#__PURE__*/React.createElement(Link, {
    to: `/browse?category=${encodeURIComponent(c.name)}`,
    className: "hover:text-white"
  }, c.icon, " ", c.name))))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h4", {
    className: "mb-4 text-sm font-bold uppercase tracking-wider text-white"
  }, "Contact"), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-2.5 text-sm text-ink-100/70"
  }, /*#__PURE__*/React.createElement("li", null, "\uD83D\uDCE7 hello@bookloop.app"), /*#__PURE__*/React.createElement("li", null, "\uD83D\uDCDE +91 9360735605"), /*#__PURE__*/React.createElement("li", null, "\uD83D\uDCCD Chennai")), /*#__PURE__*/React.createElement("p", {
    className: "mt-4 text-xs text-ink-100/50"
  }, "Mon\u2013Sat, 9am\u20137pm IST"))), /*#__PURE__*/React.createElement("div", {
    className: "mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm text-ink-100/60 sm:flex-row"
  }, /*#__PURE__*/React.createElement("p", null, "\xA9 ", new Date().getFullYear(), " BookLoop. Built for book lovers."), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-5"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#",
    className: "hover:text-white"
  }, "Privacy"), /*#__PURE__*/React.createElement("a", {
    href: "#",
    className: "hover:text-white"
  }, "Terms"), /*#__PURE__*/React.createElement("a", {
    href: "#about",
    className: "hover:text-white"
  }, "About")))));
}
