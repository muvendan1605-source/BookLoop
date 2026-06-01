import React from "react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getBooks } from "../lib/api";
import { CATEGORIES, CONDITIONS } from "../lib/categories";
import BookCard from "../components/BookCard";
import { useWishlist } from "../hooks/useWishlist";
const SORTS = [{
  value: "newest",
  label: "Newest first"
}, {
  value: "price-asc",
  label: "Price: Low to High"
}, {
  value: "price-desc",
  label: "Price: High to Low"
}, {
  value: "title",
  label: "Title A–Z"
}];
export default function Browse() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useSearchParams();
  const {
    has,
    toggle
  } = useWishlist();
  const [q, setQ] = useState(params.get("q") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [condition, setCondition] = useState("");
  const [location, setLocation] = useState("");
  const [maxPrice, setMaxPrice] = useState(1000);
  const [sort, setSort] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  useEffect(() => {
    getBooks().then(b => {
      setBooks(b);
      setLoading(false);
    });
  }, []);
  useEffect(() => {
    setQ(params.get("q") || "");
    setCategory(params.get("category") || "");
  }, [params]);
  const locations = useMemo(() => Array.from(new Set(books.map(b => b.location))).sort(), [books]);
  const filtered = useMemo(() => {
    let list = books.filter(b => b.status === "Available");
    const term = q.trim().toLowerCase();
    if (term) list = list.filter(b => b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term) || b.category.toLowerCase().includes(term));
    if (category) list = list.filter(b => b.category === category);
    if (condition) list = list.filter(b => b.condition === condition);
    if (location) list = list.filter(b => b.location === location);
    list = list.filter(b => b.price <= maxPrice);
    switch (sort) {
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case "title":
        list = [...list].sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        list = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return list;
  }, [books, q, category, condition, location, maxPrice, sort]);
  const clearAll = () => {
    setQ("");
    setCategory("");
    setCondition("");
    setLocation("");
    setMaxPrice(1000);
    setSort("newest");
    setParams({});
  };
  const activeCount = [category, condition, location].filter(Boolean).length + (maxPrice < 1000 ? 1 : 0);
  const FilterPanel = /*#__PURE__*/React.createElement("div", {
    className: "space-y-6"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "mb-2 block text-sm font-bold text-ink-900"
  }, "Category"), /*#__PURE__*/React.createElement("select", {
    value: category,
    onChange: e => setCategory(e.target.value),
    className: "w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-brand-500"
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "All categories"), CATEGORIES.map(c => /*#__PURE__*/React.createElement("option", {
    key: c.id,
    value: c.name
  }, c.name)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "mb-2 block text-sm font-bold text-ink-900"
  }, "Condition"), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, CONDITIONS.map(c => /*#__PURE__*/React.createElement("button", {
    key: c.value,
    onClick: () => setCondition(condition === c.value ? "" : c.value),
    className: `rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${condition === c.value ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-700 hover:border-brand-300"}`
  }, c.label)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "mb-2 block text-sm font-bold text-ink-900"
  }, "Max price: ", /*#__PURE__*/React.createElement("span", {
    className: "text-brand-600"
  }, "\u20B9", maxPrice)), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: 50,
    max: 1000,
    step: 10,
    value: maxPrice,
    onChange: e => setMaxPrice(Number(e.target.value)),
    className: "w-full accent-brand-600"
  }), /*#__PURE__*/React.createElement("div", {
    className: "mt-1 flex justify-between text-xs text-ink-700"
  }, /*#__PURE__*/React.createElement("span", null, "\u20B950"), /*#__PURE__*/React.createElement("span", null, "\u20B91000"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "mb-2 block text-sm font-bold text-ink-900"
  }, "Location"), /*#__PURE__*/React.createElement("select", {
    value: location,
    onChange: e => setLocation(e.target.value),
    className: "w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-brand-500"
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "All locations"), locations.map(l => /*#__PURE__*/React.createElement("option", {
    key: l,
    value: l
  }, l)))), /*#__PURE__*/React.createElement("button", {
    onClick: clearAll,
    className: "w-full rounded-xl border border-ink-200 py-2.5 text-sm font-bold text-ink-700 transition hover:bg-ink-50"
  }, "Clear all filters"));
  return /*#__PURE__*/React.createElement("div", {
    className: "mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mb-6"
  }, /*#__PURE__*/React.createElement("h1", {
    className: "font-display text-3xl font-extrabold text-ink-900"
  }, "Browse books"), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-ink-700"
  }, "Find your next read from our community marketplace.")), /*#__PURE__*/React.createElement("div", {
    className: "mb-6 flex flex-col gap-3 sm:flex-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-1 items-center gap-2 rounded-xl border border-ink-200 bg-white px-3 shadow-sm"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "h-5 w-5 text-ink-700",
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
  })), /*#__PURE__*/React.createElement("input", {
    value: q,
    onChange: e => setQ(e.target.value),
    placeholder: "Search title, author, genre\u2026",
    className: "w-full bg-transparent py-2.5 text-sm outline-none"
  })), /*#__PURE__*/React.createElement("select", {
    value: sort,
    onChange: e => setSort(e.target.value),
    className: "rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm font-semibold shadow-sm outline-none focus:border-brand-500"
  }, SORTS.map(s => /*#__PURE__*/React.createElement("option", {
    key: s.value,
    value: s.value
  }, s.label))), /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowFilters(s => !s),
    className: "flex items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-bold shadow-sm lg:hidden"
  }, "Filters ", activeCount > 0 && /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-brand-600 px-1.5 text-xs text-white"
  }, activeCount))), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-8"
  }, /*#__PURE__*/React.createElement("aside", {
    className: "hidden w-64 shrink-0 lg:block"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sticky top-20 rounded-2xl border border-ink-100 bg-white p-5 shadow-sm"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "mb-4 font-display text-lg font-bold text-ink-900"
  }, "Filters"), FilterPanel)), showFilters && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-50 lg:hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 bg-ink-900/40",
    onClick: () => setShowFilters(false)
  }), /*#__PURE__*/React.createElement("div", {
    className: "animate-float-up absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mb-4 flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "font-display text-lg font-bold"
  }, "Filters"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowFilters(false),
    className: "text-ink-700"
  }, "\u2715")), FilterPanel, /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowFilters(false),
    className: "mt-4 w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white"
  }, "Show ", filtered.length, " results"))), /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 flex-1"
  }, /*#__PURE__*/React.createElement("p", {
    className: "mb-4 text-sm font-semibold text-ink-700"
  }, loading ? "Loading…" : `${filtered.length} book${filtered.length !== 1 ? "s" : ""} found`), loading ? /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-5 md:grid-cols-3"
  }, Array.from({
    length: 6
  }).map((_, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "animate-pulse"
  }, /*#__PURE__*/React.createElement("div", {
    className: "aspect-[3/4] rounded-2xl bg-ink-100"
  }), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 h-4 w-3/4 rounded bg-ink-100"
  }), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 h-3 w-1/2 rounded bg-ink-100"
  })))) : filtered.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "rounded-2xl border border-dashed border-ink-200 bg-white py-20 text-center"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-5xl"
  }, "\uD83D\uDD0D"), /*#__PURE__*/React.createElement("h3", {
    className: "mt-4 font-display text-xl font-bold text-ink-900"
  }, "No books match your filters"), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-ink-700"
  }, "Try adjusting your search or clearing some filters."), /*#__PURE__*/React.createElement("button", {
    onClick: clearAll,
    className: "mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white"
  }, "Clear filters")) : /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-6 sm:gap-8 md:grid-cols-3"
  }, filtered.map(b => /*#__PURE__*/React.createElement(BookCard, {
    key: b.id,
    book: b,
    inWishlist: has(b.id),
    onToggleWishlist: toggle
  }))))));
}
