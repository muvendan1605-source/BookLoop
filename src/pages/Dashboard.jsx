import React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { deleteBook, getBooks, getRequests, updateRequestStatus } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useWishlist } from "../hooks/useWishlist";
import { CONDITIONS } from "../lib/categories";
import BookCard from "../components/BookCard";
const TABS = [{
  id: "overview",
  label: "Overview",
  icon: "📊"
}, {
  id: "listings",
  label: "My Listings",
  icon: "📚"
}, {
  id: "sold",
  label: "Books Sold",
  icon: "✅"
}, {
  id: "requests",
  label: "Buy Requests",
  icon: "📨"
}, {
  id: "purchases",
  label: "My Purchases",
  icon: "🛍️"
}, {
  id: "wishlist",
  label: "Wishlist",
  icon: "❤️"
}];
export default function Dashboard() {
  const {
    user
  } = useAuth();
  const {
    notify
  } = useToast();
  const {
    ids: wishIds,
    has,
    toggle
  } = useWishlist();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") || "overview");
  const [books, setBooks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [confirmDel, setConfirmDel] = useState(null);
  const load = useCallback(() => {
    getBooks().then(setBooks);
    getRequests().then(setRequests);
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const t = params.get("tab") || "overview";
    if (TABS.some(x => x.id === t)) setTab(t);
  }, [params]);
  const myListings = useMemo(() => books.filter(b => b.sellerId === user?.id && b.status === "Available"), [books, user]);
  const mySold = useMemo(() => books.filter(b => b.sellerId === user?.id && b.status === "Sold"), [books, user]);
  const incoming = useMemo(() => requests.filter(r => r.sellerId === user?.id), [requests, user]);
  const myPurchases = useMemo(() => requests.filter(r => r.buyerId === user?.id), [requests, user]);
  const wishBooks = useMemo(() => books.filter(b => wishIds.includes(b.id)), [books, wishIds]);
  const onDelete = async () => {
    if (!confirmDel) return;
    await deleteBook(confirmDel.id);
    notify("Listing deleted.", "info");
    setConfirmDel(null);
    load();
  };
  const handleStatus = async (r, status) => {
    await updateRequestStatus(r.id, status);
    notify(`Request ${status.toLowerCase()}.`, "success");
    load();
  };
  const changeTab = t => {
    setTab(t);
    setParams(t === "overview" ? {} : {
      tab: t
    });
  };
  if (!user) return null;
  const initials = user.name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
  const stats = [{
    label: "Active listings",
    value: myListings.length,
    icon: "📚",
    color: "from-brand-500 to-brand-700"
  }, {
    label: "Books sold",
    value: mySold.length,
    icon: "✅",
    color: "from-emerald-500 to-teal-600"
  }, {
    label: "Buy requests",
    value: incoming.filter(r => r.status === "Pending").length,
    icon: "📨",
    color: "from-amber-500 to-orange-600"
  }, {
    label: "Wishlist",
    value: wishBooks.length,
    icon: "❤️",
    color: "from-rose-500 to-pink-600"
  }];
  return /*#__PURE__*/React.createElement("div", {
    className: "mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mb-8 flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-ink-900 to-brand-900 p-7 text-white sm:flex-row sm:items-center sm:justify-between"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-2xl font-extrabold"
  }, initials), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "font-display text-2xl font-extrabold"
  }, "Hi, ", user.name.split(" ")[0], " \uD83D\uDC4B"), /*#__PURE__*/React.createElement("p", {
    className: "text-brand-100"
  }, user.email, " \xB7 Member since ", new Date(user.joined).getFullYear()))), /*#__PURE__*/React.createElement(Link, {
    to: "/sell",
    className: "inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-700 transition hover:bg-accent-400 hover:text-ink-900"
  }, "+ List a new book")), /*#__PURE__*/React.createElement("div", {
    className: "mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
  }, stats.map(s => /*#__PURE__*/React.createElement("div", {
    key: s.label,
    className: "rounded-2xl border border-ink-100 bg-white p-5 shadow-sm"
  }, /*#__PURE__*/React.createElement("span", {
    className: `flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${s.color} text-xl`
  }, s.icon), /*#__PURE__*/React.createElement("p", {
    className: "mt-3 font-display text-3xl font-extrabold text-ink-900"
  }, s.value), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-ink-700"
  }, s.label)))), /*#__PURE__*/React.createElement("div", {
    className: "mb-6 flex gap-2 overflow-x-auto no-scrollbar border-b border-ink-100 pb-px"
  }, TABS.map(t => /*#__PURE__*/React.createElement("button", {
    key: t.id,
    onClick: () => changeTab(t.id),
    className: `flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition ${tab === t.id ? "border-brand-600 text-brand-600" : "border-transparent text-ink-700 hover:text-ink-900"}`
  }, /*#__PURE__*/React.createElement("span", null, t.icon), " ", t.label))), /*#__PURE__*/React.createElement("div", {
    className: "animate-fade-in"
  }, tab === "overview" && /*#__PURE__*/React.createElement("div", {
    className: "space-y-8"
  }, /*#__PURE__*/React.createElement(DashSection, {
    title: "Recent listings",
    empty: "You haven't listed any books yet.",
    link: myListings.length === 0
  }, myListings.slice(0, 4).map(b => /*#__PURE__*/React.createElement(BookCard, {
    key: b.id,
    book: b,
    inWishlist: has(b.id),
    onToggleWishlist: toggle
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "mb-4 font-display text-lg font-bold text-ink-900"
  }, "Latest buy requests"), incoming.length === 0 ? /*#__PURE__*/React.createElement(EmptyState, {
    icon: "\uD83D\uDCED",
    text: "No buy requests yet. Share your listings to attract buyers!"
  }) : /*#__PURE__*/React.createElement("div", {
    className: "space-y-3"
  }, incoming.slice(0, 3).map(r => /*#__PURE__*/React.createElement(RequestRow, {
    key: r.id,
    r: r,
    role: "seller",
    onStatus: handleStatus
  }))))), tab === "listings" && (myListings.length === 0 ? /*#__PURE__*/React.createElement(EmptyState, {
    icon: "\uD83D\uDCDA",
    text: "No active listings. Start selling your books today!",
    cta: true
  }) : /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
  }, myListings.map(b => /*#__PURE__*/React.createElement(ListingCard, {
    key: b.id,
    book: b,
    onDelete: () => setConfirmDel(b)
  })))), tab === "sold" && (mySold.length === 0 ? /*#__PURE__*/React.createElement(EmptyState, {
    icon: "\u2705",
    text: "No books sold yet. Your completed sales will appear here."
  }) : /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
  }, mySold.map(b => /*#__PURE__*/React.createElement(BookCard, {
    key: b.id,
    book: b
  })))), tab === "requests" && (incoming.length === 0 ? /*#__PURE__*/React.createElement(EmptyState, {
    icon: "\uD83D\uDCE8",
    text: "No buy requests yet."
  }) : /*#__PURE__*/React.createElement("div", {
    className: "space-y-3"
  }, incoming.map(r => /*#__PURE__*/React.createElement(RequestRow, {
    key: r.id,
    r: r,
    role: "seller",
    onStatus: handleStatus
  })))), tab === "purchases" && (myPurchases.length === 0 ? /*#__PURE__*/React.createElement(EmptyState, {
    icon: "\uD83D\uDECD\uFE0F",
    text: "You haven't requested any books yet. Browse the marketplace!",
    cta: true,
    browse: true
  }) : /*#__PURE__*/React.createElement("div", {
    className: "space-y-3"
  }, myPurchases.map(r => /*#__PURE__*/React.createElement(RequestRow, {
    key: r.id,
    r: r,
    role: "buyer"
  })))), tab === "wishlist" && (wishBooks.length === 0 ? /*#__PURE__*/React.createElement(EmptyState, {
    icon: "\u2764\uFE0F",
    text: "Your wishlist is empty. Tap the heart on any book to save it.",
    cta: true,
    browse: true
  }) : /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
  }, wishBooks.map(b => /*#__PURE__*/React.createElement(BookCard, {
    key: b.id,
    book: b,
    inWishlist: has(b.id),
    onToggleWishlist: toggle
  }))))), confirmDel && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-50 flex items-center justify-center p-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 bg-ink-900/50",
    onClick: () => setConfirmDel(null)
  }), /*#__PURE__*/React.createElement("div", {
    className: "animate-float-up relative w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-4xl"
  }, "\uD83D\uDDD1\uFE0F"), /*#__PURE__*/React.createElement("h3", {
    className: "mt-3 font-display text-xl font-bold text-ink-900"
  }, "Delete this listing?"), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-sm text-ink-700"
  }, "\"", confirmDel.title, "\" will be permanently removed."), /*#__PURE__*/React.createElement("div", {
    className: "mt-5 flex gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setConfirmDel(null),
    className: "flex-1 rounded-xl border border-ink-200 py-3 text-sm font-bold text-ink-700"
  }, "Cancel"), /*#__PURE__*/React.createElement("button", {
    onClick: onDelete,
    className: "flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white"
  }, "Delete")))));
}
function DashSection({
  title,
  children,
  empty,
  link
}) {
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "mb-4 flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "font-display text-lg font-bold text-ink-900"
  }, title), /*#__PURE__*/React.createElement(Link, {
    to: "/sell",
    className: "text-sm font-bold text-brand-600"
  }, "+ Add")), link ? /*#__PURE__*/React.createElement(EmptyState, {
    icon: "\uD83D\uDCDA",
    text: empty,
    cta: true
  }) : /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
  }, children));
}
function ListingCard({
  book,
  onDelete
}) {
  const cond = CONDITIONS.find(c => c.value === book.condition);
  return /*#__PURE__*/React.createElement("div", {
    className: "flex gap-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-sm"
  }, /*#__PURE__*/React.createElement(Link, {
    to: `/book/${book.id}`,
    className: "aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-lg bg-ink-100"
  }, /*#__PURE__*/React.createElement("img", {
    src: book.image,
    alt: book.title,
    className: "h-full w-full object-cover"
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex min-w-0 flex-1 flex-col"
  }, /*#__PURE__*/React.createElement(Link, {
    to: `/book/${book.id}`,
    className: "line-clamp-1 font-bold text-ink-900 hover:text-brand-600"
  }, book.title), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-ink-700"
  }, book.author), /*#__PURE__*/React.createElement("div", {
    className: "mt-1 flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "font-display font-extrabold text-brand-600"
  }, "\u20B9", book.price), /*#__PURE__*/React.createElement("span", {
    className: `rounded-full px-2 py-0.5 text-[10px] font-bold ${cond?.color}`
  }, book.condition)), /*#__PURE__*/React.createElement("div", {
    className: "mt-auto flex gap-2 pt-2"
  }, /*#__PURE__*/React.createElement(Link, {
    to: `/sell?edit=${book.id}`,
    className: "flex-1 rounded-lg bg-ink-50 py-1.5 text-center text-xs font-bold text-ink-800 transition hover:bg-ink-100"
  }, "Edit"), /*#__PURE__*/React.createElement("button", {
    onClick: onDelete,
    className: "flex-1 rounded-lg bg-rose-50 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
  }, "Delete"))));
}
function RequestRow({
  r,
  role,
  onStatus
}) {
  const colors = {
    Pending: "bg-amber-100 text-amber-700",
    Accepted: "bg-sky-100 text-sky-700",
    Completed: "bg-emerald-100 text-emerald-700",
    Declined: "bg-rose-100 text-rose-700"
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
  }, /*#__PURE__*/React.createElement(Link, {
    to: `/book/${r.bookId}`,
    className: "aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-lg bg-ink-100"
  }, /*#__PURE__*/React.createElement("img", {
    src: r.bookImage,
    alt: r.bookTitle,
    className: "h-full w-full object-cover"
  })), /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 flex-1"
  }, /*#__PURE__*/React.createElement("p", {
    className: "line-clamp-1 font-bold text-ink-900"
  }, r.bookTitle), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-ink-700"
  }, role === "seller" ? `From ${r.buyerName}` : `Seller: ${r.sellerName}`, " \xB7 \u20B9", r.price), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 line-clamp-1 text-xs italic text-ink-700"
  }, "\"", r.message, "\"")), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: `rounded-full px-3 py-1 text-xs font-bold ${colors[r.status]}`
  }, r.status), role === "seller" && onStatus && r.status === "Pending" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    onClick: () => onStatus(r, "Accepted"),
    className: "rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white"
  }, "Accept"), /*#__PURE__*/React.createElement("button", {
    onClick: () => onStatus(r, "Declined"),
    className: "rounded-lg bg-ink-100 px-3 py-1.5 text-xs font-bold text-ink-700"
  }, "Decline")), role === "seller" && onStatus && r.status === "Accepted" && /*#__PURE__*/React.createElement("button", {
    onClick: () => onStatus(r, "Completed"),
    className: "rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
  }, "Mark sold")));
}
function EmptyState({
  icon,
  text,
  cta,
  browse
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "rounded-2xl border border-dashed border-ink-200 bg-white py-16 text-center"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-5xl"
  }, icon), /*#__PURE__*/React.createElement("p", {
    className: "mx-auto mt-4 max-w-xs text-ink-700"
  }, text), cta && /*#__PURE__*/React.createElement(Link, {
    to: browse ? "/browse" : "/sell",
    className: "mt-5 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white"
  }, browse ? "Browse books" : "List a book"));
}
