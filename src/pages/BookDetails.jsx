import React from "react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createRequest, getBook, getBooks } from "../lib/api";
import { CONDITIONS } from "../lib/categories";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useWishlist } from "../hooks/useWishlist";
import BookCard from "../components/BookCard";
export default function BookDetails() {
  const {
    id
  } = useParams();
  const navigate = useNavigate();
  const {
    user
  } = useAuth();
  const {
    notify
  } = useToast();
  const {
    has,
    toggle
  } = useWishlist();
  const [book, setBook] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [message, setMessage] = useState("");
  const [showContact, setShowContact] = useState(false);
  const [sending, setSending] = useState(false);
  useEffect(() => {
    setLoading(true);
    const bid = Number(id);
    getBook(bid).then(b => {
      setBook(b || null);
      setLoading(false);
      if (b) {
        getBooks().then(all => setRelated(all.filter(x => x.category === b.category && x.id !== b.id && x.status === "Available").slice(0, 4)));
      }
    });
    window.scrollTo(0, 0);
  }, [id]);
  if (loading) return /*#__PURE__*/React.createElement("div", {
    className: "flex min-h-[60vh] items-center justify-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600"
  }));
  if (!book) return /*#__PURE__*/React.createElement("div", {
    className: "mx-auto max-w-md px-4 py-24 text-center"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-6xl"
  }, "\uD83D\uDCDA"), /*#__PURE__*/React.createElement("h1", {
    className: "mt-4 font-display text-2xl font-bold"
  }, "Book not found"), /*#__PURE__*/React.createElement(Link, {
    to: "/browse",
    className: "mt-6 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white"
  }, "Back to browse"));
  const cond = CONDITIONS.find(c => c.value === book.condition);
  const isOwner = user?.id === book.sellerId;
  const sendRequest = async () => {
    if (!user) {
      navigate("/login", {
        state: {
          from: `/book/${book.id}`
        }
      });
      return;
    }
    setSending(true);
    try {
      await createRequest({
        bookId: book.id,
        bookTitle: book.title,
        bookImage: book.image,
        price: book.price,
        buyerId: user.id,
        buyerName: user.name,
        sellerId: book.sellerId,
        sellerName: book.sellerName,
        message: message || `Hi, I'm interested in "${book.title}". Is it still available?`
      });
      notify("Buy request sent to the seller!", "success");
      setModal(false);
      setMessage("");
    } catch {
      notify("Could not send request. Try again.", "error");
    } finally {
      setSending(false);
    }
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement("nav", {
    className: "mb-6 flex items-center gap-2 text-sm text-ink-700"
  }, /*#__PURE__*/React.createElement(Link, {
    to: "/",
    className: "hover:text-brand-600"
  }, "Home"), " /", /*#__PURE__*/React.createElement(Link, {
    to: "/browse",
    className: "hover:text-brand-600"
  }, "Browse"), " /", /*#__PURE__*/React.createElement("span", {
    className: "font-semibold text-ink-900"
  }, book.title)), /*#__PURE__*/React.createElement("div", {
    className: "grid gap-10 lg:grid-cols-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:sticky lg:top-20 lg:self-start"
  }, /*#__PURE__*/React.createElement("div", {
    className: "relative overflow-hidden rounded-3xl border border-ink-100 bg-white p-6 shadow-sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mx-auto aspect-[3/4] max-w-sm overflow-hidden rounded-2xl bg-ink-100 shadow-lg"
  }, /*#__PURE__*/React.createElement("img", {
    src: book.image,
    alt: book.title,
    className: "h-full w-full object-cover"
  })), book.status === "Sold" && /*#__PURE__*/React.createElement("span", {
    className: "absolute left-10 top-10 rotate-[-8deg] rounded-lg bg-rose-600 px-4 py-1 text-lg font-extrabold uppercase text-white"
  }, "Sold"))), /*#__PURE__*/React.createElement("div", {
    className: "animate-fade-in"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700"
  }, book.category), /*#__PURE__*/React.createElement("span", {
    className: `rounded-full px-3 py-1 text-xs font-bold ${cond?.color}`
  }, book.condition, " condition")), /*#__PURE__*/React.createElement("h1", {
    className: "mt-4 font-display text-3xl font-extrabold leading-tight text-ink-900 sm:text-4xl"
  }, book.title), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-lg text-ink-700"
  }, "by ", /*#__PURE__*/React.createElement("span", {
    className: "font-semibold"
  }, book.author)), /*#__PURE__*/React.createElement("p", {
    className: "mt-5 font-display text-4xl font-extrabold text-brand-600"
  }, "\u20B9", book.price), /*#__PURE__*/React.createElement("div", {
    className: "mt-6 flex flex-wrap gap-3"
  }, !isOwner && book.status === "Available" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    onClick: () => setModal(true),
    className: "flex-1 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-700 sm:flex-none"
  }, "Send buy request"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowContact(s => !s),
    className: "rounded-xl border border-ink-200 px-6 py-3.5 text-sm font-bold text-ink-800 transition hover:bg-ink-50"
  }, showContact ? "Hide contact" : "Contact seller")), isOwner && /*#__PURE__*/React.createElement(Link, {
    to: `/sell?edit=${book.id}`,
    className: "rounded-xl bg-ink-900 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-ink-800"
  }, "Edit this listing"), /*#__PURE__*/React.createElement("button", {
    onClick: () => {
      if (!user) return navigate("/login");
      const added = toggle(book.id);
      notify(added ? "Added to wishlist" : "Removed from wishlist", "info");
    },
    className: `flex h-12 w-12 items-center justify-center rounded-xl border transition ${has(book.id) ? "border-rose-200 bg-rose-50 text-rose-500" : "border-ink-200 text-ink-700 hover:text-rose-500"}`,
    "aria-label": "Wishlist"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "h-5 w-5",
    viewBox: "0 0 24 24",
    fill: has(book.id) ? "currentColor" : "none",
    stroke: "currentColor",
    strokeWidth: 2
  }, /*#__PURE__*/React.createElement("path", {
    d: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"
  })))), showContact && !isOwner && /*#__PURE__*/React.createElement("div", {
    className: "animate-float-up mt-4 rounded-2xl border border-brand-100 bg-brand-50 p-4"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-sm font-bold text-ink-900"
  }, "Contact details"), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-sm text-ink-700"
  }, "\uD83D\uDCDE ", book.contact), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-ink-700"
  }, "\uD83D\uDCCD ", book.location)), /*#__PURE__*/React.createElement("div", {
    className: "mt-6 flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 font-bold text-white"
  }, book.sellerName.split(" ").map(n => n[0]).slice(0, 2).join("")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "text-xs font-semibold text-ink-700"
  }, "Sold by"), /*#__PURE__*/React.createElement("p", {
    className: "font-bold text-ink-900"
  }, book.sellerName)), /*#__PURE__*/React.createElement("span", {
    className: "ml-auto flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700"
  }, "\u2713 Verified")), /*#__PURE__*/React.createElement("div", {
    className: "mt-6"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "font-display text-lg font-bold text-ink-900"
  }, "Description"), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 leading-relaxed text-ink-700"
  }, book.description)), /*#__PURE__*/React.createElement("dl", {
    className: "mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
  }, [["Author", book.author], ["Genre", book.category], ["Condition", book.condition], ["Location", book.location]].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    className: "rounded-xl border border-ink-100 bg-white p-3"
  }, /*#__PURE__*/React.createElement("dt", {
    className: "text-xs font-semibold text-ink-700"
  }, k), /*#__PURE__*/React.createElement("dd", {
    className: "mt-0.5 line-clamp-1 text-sm font-bold text-ink-900"
  }, v)))))), related.length > 0 && /*#__PURE__*/React.createElement("section", {
    className: "mt-16"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "mb-6 font-display text-2xl font-extrabold text-ink-900"
  }, "More in ", book.category), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4"
  }, related.map(b => /*#__PURE__*/React.createElement(BookCard, {
    key: b.id,
    book: b,
    inWishlist: has(b.id),
    onToggleWishlist: toggle
  })))), modal && /*#__PURE__*/React.createElement("div", {
    className: "fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 bg-ink-900/50",
    onClick: () => setModal(false)
  }), /*#__PURE__*/React.createElement("div", {
    className: "animate-float-up relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "font-display text-xl font-bold text-ink-900"
  }, "Send a buy request"), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-sm text-ink-700"
  }, "for \"", book.title, "\" \u2014 \u20B9", book.price), /*#__PURE__*/React.createElement("textarea", {
    value: message,
    onChange: e => setMessage(e.target.value),
    rows: 4,
    placeholder: `Hi ${book.sellerName.split(" ")[0]}, is this book still available?`,
    className: "mt-4 w-full resize-none rounded-xl border border-ink-200 p-3 text-sm outline-none focus:border-brand-500"
  }), /*#__PURE__*/React.createElement("div", {
    className: "mt-4 flex gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setModal(false),
    className: "flex-1 rounded-xl border border-ink-200 py-3 text-sm font-bold text-ink-700"
  }, "Cancel"), /*#__PURE__*/React.createElement("button", {
    onClick: sendRequest,
    disabled: sending,
    className: "flex-1 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white disabled:opacity-60"
  }, sending ? "Sending…" : "Send request")))));
}
