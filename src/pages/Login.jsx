import React from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Logo from "../components/Logo";
export default function Login() {
  const {
    login
  } = useAuth();
  const {
    notify
  } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async e => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      notify("Welcome back!", "success");
      navigate(from, {
        replace: true
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return /*#__PURE__*/React.createElement("div", {
    className: "grid min-h-[calc(100vh-4rem)] lg:grid-cols-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-center px-4 py-12"
  }, /*#__PURE__*/React.createElement("div", {
    className: "w-full max-w-sm animate-float-up"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mb-8 lg:hidden"
  }, /*#__PURE__*/React.createElement(Logo, null)), /*#__PURE__*/React.createElement("h1", {
    className: "font-display text-3xl font-extrabold text-ink-900"
  }, "Welcome back"), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-ink-700"
  }, "Log in to manage your books and wishlist."), error && /*#__PURE__*/React.createElement("div", {
    className: "mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
  }, error), /*#__PURE__*/React.createElement("form", {
    onSubmit: submit,
    className: "mt-6 space-y-4"
  }, /*#__PURE__*/React.createElement(Field, {
    label: "Email",
    type: "email",
    value: email,
    onChange: setEmail,
    placeholder: "you@example.com"
  }), /*#__PURE__*/React.createElement(Field, {
    label: "Password",
    type: "password",
    value: password,
    onChange: setPassword,
    placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
  }), /*#__PURE__*/React.createElement("button", {
    disabled: loading,
    className: "w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-700 disabled:opacity-60"
  }, loading ? "Logging in…" : "Log in")), /*#__PURE__*/React.createElement("p", {
    className: "mt-6 text-center text-sm text-ink-700"
  }, "New to BookLoop?", " ", /*#__PURE__*/React.createElement(Link, {
    to: "/signup",
    className: "font-bold text-brand-600 hover:underline"
  }, "Create an account")))), /*#__PURE__*/React.createElement("div", {
    className: "relative hidden overflow-hidden bg-gradient-to-br from-brand-600 to-brand-800 lg:block"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/10 blur-3xl"
  }), /*#__PURE__*/React.createElement("div", {
    className: "absolute -bottom-20 -left-10 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl"
  }), /*#__PURE__*/React.createElement("div", {
    className: "relative flex h-full flex-col justify-between p-12"
  }, /*#__PURE__*/React.createElement(Logo, {
    light: true
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "text-5xl"
  }, "\uD83D\uDCDA"), /*#__PURE__*/React.createElement("h2", {
    className: "mt-6 max-w-sm font-display text-3xl font-extrabold leading-tight text-white"
  }, "Thousands of pre-loved books waiting for a new reader."), /*#__PURE__*/React.createElement("p", {
    className: "mt-4 max-w-sm text-brand-100"
  }, "Join a thriving community that buys, sells and shares the joy of reading \u2014 sustainably.")), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-8 text-white"
  }, [["12K+", "Books"], ["8K+", "Readers"], ["50+", "Cities"]].map(([n, l]) => /*#__PURE__*/React.createElement("div", {
    key: l
  }, /*#__PURE__*/React.createElement("p", {
    className: "font-display text-2xl font-extrabold"
  }, n), /*#__PURE__*/React.createElement("p", {
    className: "text-sm text-brand-100"
  }, l)))))));
}
export function Field({
  label,
  type = "text",
  value,
  onChange,
  placeholder
}) {
  return /*#__PURE__*/React.createElement("label", {
    className: "block"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mb-1.5 block text-sm font-bold text-ink-900"
  }, label), /*#__PURE__*/React.createElement("input", {
    type: type,
    value: value,
    onChange: e => onChange(e.target.value),
    placeholder: placeholder,
    required: true,
    className: "w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
  }));
}
