import React from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getBooks } from "../lib/api";
import { CATEGORIES } from "../lib/categories";
import BookCard from "../components/BookCard";
import { useWishlist } from "../hooks/useWishlist";
export default function Home() {
  const [books, setBooks] = useState([]);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const {
    has,
    toggle
  } = useWishlist();
  useEffect(() => {
    getBooks().then(setBooks);
  }, []);
  const featured = books.filter(b => b.status === "Available").slice(0, 8);
  const trending = books.filter(b => b.status === "Available").slice(0, 4);
  const onSearch = e => {
    e.preventDefault();
    navigate(`/browse?q=${encodeURIComponent(query)}`);
  };
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("section", {
    className: "relative overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-accent-400/10"
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-brand-300/30 blur-3xl"
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute -right-20 top-40 -z-10 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl"
  }), /*#__PURE__*/React.createElement("div", {
    className: "mx-auto grid max-w-7xl items-start gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 lg:px-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "animate-float-up"
  }, /*#__PURE__*/React.createElement("span", {
    className: "inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-4 py-1.5 text-xs font-bold text-brand-700"
  }, /*#__PURE__*/React.createElement("span", {
    className: "h-2 w-2 rounded-full bg-emerald-500"
  }), " 12,000+ books finding new homes"), /*#__PURE__*/React.createElement("h1", {
    className: "mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl"
  }, "Give your books a", " ", /*#__PURE__*/React.createElement("span", {
    className: "bg-gradient-to-r from-brand-600 to-accent-500 bg-clip-text text-transparent"
  }, "second story")), /*#__PURE__*/React.createElement("p", {
    className: "mt-5 max-w-lg text-lg leading-relaxed text-ink-700"
  }, "Buy affordable pre-loved books and sell the ones you've finished. A simple, trusted marketplace built by readers, for readers."), /*#__PURE__*/React.createElement("form", {
    onSubmit: onSearch,
    className: "mt-8 flex max-w-lg items-center gap-2 rounded-2xl border border-ink-100 bg-white p-2 shadow-lg shadow-ink-900/5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "pl-3 text-ink-700"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "h-5 w-5",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "11",
    r: "8"
  }), /*#__PURE__*/React.createElement("path", {
    d: "m21 21-4.3-4.3"
  }))), /*#__PURE__*/React.createElement("input", {
    value: query,
    onChange: e => setQuery(e.target.value),
    placeholder: "Search by title, author or genre\u2026",
    className: "flex-1 bg-transparent px-2 py-2 text-sm text-ink-900 outline-none placeholder:text-ink-700/60"
  }), /*#__PURE__*/React.createElement("button", {
    className: "rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-brand-500/30 transition hover:bg-brand-700"
  }, "Search")), /*#__PURE__*/React.createElement("div", {
    className: "mt-8 flex flex-wrap items-center gap-x-8 gap-y-3"
  }, [["12K+", "Books listed"], ["8K+", "Happy readers"], ["50+", "Cities"]].map(([n, l]) => /*#__PURE__*/React.createElement("div", {
    key: l
  }, /*#__PURE__*/React.createElement("p", {
    className: "font-display text-2xl font-extrabold text-ink-900"
  }, n), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-ink-700"
  }, l))))), /*#__PURE__*/React.createElement("div", {
    className: "relative hidden lg:block"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-4"
  }, featured.slice(0, 2).map((b, i) => /*#__PURE__*/React.createElement(Link, {
    key: b.id,
    to: `/book/${b.id}`,
    className: `animate-float-up overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-xl shadow-ink-900/10 transition hover:-translate-y-1 ${i % 2 === 1 ? "mt-8" : ""}`,
    style: {
      animationDelay: `${i * 90}ms`
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "aspect-[3/4] overflow-hidden bg-ink-100"
  }, /*#__PURE__*/React.createElement("img", {
    src: b.image,
    alt: b.title,
    className: "h-full w-full object-cover"
  })), /*#__PURE__*/React.createElement("div", {
    className: "p-3"
  }, /*#__PURE__*/React.createElement("p", {
    className: "line-clamp-1 text-sm font-bold text-ink-900"
  }, b.title), /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold text-brand-600"
  }, "\u20B9", b.price)))))))), /*#__PURE__*/React.createElement("section", {
    className: "mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement(SectionHead, {
    eyebrow: "Browse by",
    title: "Shop by category"
  }), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5"
  }, CATEGORIES.map(c => /*#__PURE__*/React.createElement(Link, {
    key: c.id,
    to: `/browse?category=${encodeURIComponent(c.name)}`,
    className: "group flex flex-col items-center gap-3 rounded-2xl border border-ink-100 bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg"
  }, /*#__PURE__*/React.createElement("span", {
    className: `flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${c.color} text-2xl shadow-md`
  }, c.icon), /*#__PURE__*/React.createElement("span", {
    className: "text-sm font-bold text-ink-800 group-hover:text-brand-600"
  }, c.name))))), /*#__PURE__*/React.createElement("section", {
    className: "mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement(SectionHead, {
    eyebrow: "Hand-picked",
    title: "Featured books",
    action: {
      to: "/browse",
      label: "View all"
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-6 sm:gap-8 md:grid-cols-3 lg:grid-cols-4"
  }, featured.map(b => /*#__PURE__*/React.createElement(BookCard, {
    key: b.id,
    book: b,
    inWishlist: has(b.id),
    onToggleWishlist: toggle
  })))), /*#__PURE__*/React.createElement("section", {
    className: "mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement(SectionHead, {
    eyebrow: "Simple & fast",
    title: "How BookLoop works"
  }), /*#__PURE__*/React.createElement("div", {
    className: "grid gap-5 md:grid-cols-3"
  }, [{
    icon: "📷",
    title: "List your book",
    text: "Snap a photo, set a fair price and post your listing in under a minute."
  }, {
    icon: "💬",
    title: "Connect with buyers",
    text: "Chat, agree on a price and arrange a handover or delivery that suits you."
  }, {
    icon: "📦",
    title: "Sell & earn",
    text: "Complete the deal, mark it sold and watch your shelf — and wallet — grow."
  }].map((s, i) => /*#__PURE__*/React.createElement("div", {
    key: s.title,
    className: "relative rounded-2xl border border-ink-100 bg-white p-7 shadow-sm"
  }, /*#__PURE__*/React.createElement("span", {
    className: "absolute right-6 top-5 font-display text-5xl font-extrabold text-ink-100"
  }, i + 1), /*#__PURE__*/React.createElement("span", {
    className: "flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-3xl"
  }, s.icon), /*#__PURE__*/React.createElement("h3", {
    className: "mt-4 font-display text-lg font-bold text-ink-900"
  }, s.title), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-sm leading-relaxed text-ink-700"
  }, s.text))))), /*#__PURE__*/React.createElement("section", {
    className: "mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement(SectionHead, {
    eyebrow: "Just in",
    title: "Recently added",
    action: {
      to: "/browse",
      label: "Browse all"
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-6 sm:gap-8 md:grid-cols-4"
  }, trending.map(b => /*#__PURE__*/React.createElement(BookCard, {
    key: b.id,
    book: b,
    inWishlist: has(b.id),
    onToggleWishlist: toggle
  })))), /*#__PURE__*/React.createElement("section", {
    className: "mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-14 text-center shadow-2xl shadow-brand-500/30"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl"
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute -bottom-12 -left-8 h-56 w-56 rounded-full bg-accent-400/20 blur-2xl"
  }), /*#__PURE__*/React.createElement("h2", {
    className: "relative font-display text-3xl font-extrabold text-white sm:text-4xl"
  }, "Got books gathering dust?"), /*#__PURE__*/React.createElement("p", {
    className: "relative mx-auto mt-3 max-w-xl text-brand-100"
  }, "Turn your finished reads into cash and help a fellow reader discover their next favourite."), /*#__PURE__*/React.createElement(Link, {
    to: "/sell",
    className: "relative mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-bold text-brand-700 shadow-lg transition hover:bg-accent-400 hover:text-ink-900"
  }, "Start selling now", /*#__PURE__*/React.createElement("svg", {
    className: "h-4 w-4",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.5
  }, /*#__PURE__*/React.createElement("path", {
    d: "M5 12h14M13 6l6 6-6 6"
  }))))));
}
function SectionHead({
  eyebrow,
  title,
  action
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "mb-7 flex items-end justify-between"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-bold uppercase tracking-wider text-brand-600"
  }, eyebrow), /*#__PURE__*/React.createElement("h2", {
    className: "mt-1 font-display text-2xl font-extrabold text-ink-900 sm:text-3xl"
  }, title)), action && /*#__PURE__*/React.createElement(Link, {
    to: action.to,
    className: "hidden shrink-0 text-sm font-bold text-brand-600 hover:text-brand-700 sm:block"
  }, action.label, " \u2192"));
}
