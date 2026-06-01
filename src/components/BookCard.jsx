import React from "react";
import { Link } from "react-router-dom";
import { CONDITIONS } from "../lib/categories";
export default function BookCard({
  book,
  inWishlist,
  onToggleWishlist
}) {
  const cond = CONDITIONS.find(c => c.value === book.condition);
  return /*#__PURE__*/React.createElement("div", {
    className: "group relative flex flex-col overflow-hidden rounded-3xl border border-ink-100/80 bg-white shadow-sm shadow-ink-950/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-brand-500/10"
  }, /*#__PURE__*/React.createElement(Link, {
    to: `/book/${book.id}`,
    className: "relative block aspect-[3/4] overflow-hidden bg-ink-50"
  }, /*#__PURE__*/React.createElement("img", {
    src: book.image,
    alt: book.title,
    loading: "lazy",
    className: "h-full w-full object-cover transition-transform duration-700 group-hover:scale-105",
    onError: e => {
      e.target.src = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='400'><rect width='100%' height='100%' fill='%23e9edf5'/><text x='50%' y='50%' font-family='sans-serif' font-size='20' fill='%238a93a6' text-anchor='middle' dy='.3em'>No Cover</text></svg>`);
    }
  }), book.status === "Sold" && /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 flex items-center justify-center bg-ink-900/55"
  }, /*#__PURE__*/React.createElement("span", {
    className: "rotate-[-8deg] rounded-xl border-2 border-white px-4 py-1.5 text-lg font-extrabold uppercase tracking-wider text-white"
  }, "Sold")), /*#__PURE__*/React.createElement("span", {
    className: `absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase shadow-sm ${cond?.color}`
  }, book.condition)), onToggleWishlist && /*#__PURE__*/React.createElement("button", {
    onClick: () => onToggleWishlist(book.id),
    "aria-label": "Toggle wishlist",
    className: `absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-all duration-300 ${inWishlist ? "bg-rose-500 text-white scale-110" : "bg-white/90 text-ink-700 hover:scale-110 hover:text-rose-500"}`
  }, /*#__PURE__*/React.createElement("svg", {
    className: "h-4.5 w-4.5",
    viewBox: "0 0 24 24",
    fill: inWishlist ? "currentColor" : "none",
    stroke: "currentColor",
    strokeWidth: 2.5
  }, /*#__PURE__*/React.createElement("path", {
    d: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-1 flex-col p-5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mb-2 text-[10px] font-extrabold uppercase tracking-wider text-brand-600"
  }, book.category), /*#__PURE__*/React.createElement(Link, {
    to: `/book/${book.id}`,
    className: "line-clamp-2 font-display text-[15px] font-extrabold leading-snug text-ink-900 transition hover:text-brand-600"
  }, book.title), /*#__PURE__*/React.createElement("p", {
    className: "mt-1.5 text-xs font-semibold text-ink-600"
  }, "by ", book.author), /*#__PURE__*/React.createElement("div", {
    className: "mt-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-ink-500"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "h-3.5 w-3.5 text-ink-400",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2
  }, /*#__PURE__*/React.createElement("path", {
    d: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "10",
    r: "3"
  })), book.location), /*#__PURE__*/React.createElement("div", {
    className: "mt-5 flex items-center justify-between pt-3.5 border-t border-ink-50/60"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-display text-lg font-extrabold text-ink-950"
  }, "\u20B9", book.price), /*#__PURE__*/React.createElement(Link, {
    to: `/book/${book.id}`,
    className: "rounded-xl bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-700 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:shadow-md group-hover:shadow-brand-500/25"
  }, "View Details"))));
}
