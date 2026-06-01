import React from "react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { updateProfile } from "../lib/api";
export default function Profile() {
  const {
    user,
    refresh
  } = useAuth();
  const {
    notify
  } = useToast();
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    location: user?.location || "",
    bio: user?.bio || ""
  });
  const [saving, setSaving] = useState(false);
  if (!user) return null;
  const set = (k, v) => setForm(f => ({
    ...f,
    [k]: v
  }));
  const initials = user.name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();
  const save = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateProfile(user.id, form);
      refresh(updated);
      notify("Profile updated!", "success");
    } catch {
      notify("Could not save. Try again.", "error");
    } finally {
      setSaving(false);
    }
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mb-6 flex items-center justify-between"
  }, /*#__PURE__*/React.createElement("h1", {
    className: "font-display text-3xl font-extrabold text-ink-900"
  }, "Profile settings"), /*#__PURE__*/React.createElement(Link, {
    to: "/dashboard",
    className: "text-sm font-bold text-brand-600"
  }, "\u2190 Dashboard")), /*#__PURE__*/React.createElement("div", {
    className: "mb-6 flex items-center gap-5 rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white"
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex h-20 w-20 items-center justify-center rounded-2xl bg-white/15 text-3xl font-extrabold"
  }, initials), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    className: "font-display text-xl font-extrabold"
  }, user.name), /*#__PURE__*/React.createElement("p", {
    className: "text-brand-100"
  }, user.email), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-sm text-brand-100/80"
  }, "Member since ", new Date(user.joined).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
  })))), /*#__PURE__*/React.createElement("form", {
    onSubmit: save,
    className: "space-y-4 rounded-2xl border border-ink-100 bg-white p-6 shadow-sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid gap-4 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement(Field, {
    label: "Full name",
    value: form.name,
    onChange: v => set("name", v)
  }), /*#__PURE__*/React.createElement(Field, {
    label: "Email (locked)",
    value: user.email,
    onChange: () => {},
    disabled: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid gap-4 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement(Field, {
    label: "Phone",
    value: form.phone,
    onChange: v => set("phone", v),
    placeholder: "+91 ..."
  }), /*#__PURE__*/React.createElement(Field, {
    label: "Location",
    value: form.location,
    onChange: v => set("location", v),
    placeholder: "City, State"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "mb-1.5 block text-sm font-bold text-ink-900"
  }, "Bio"), /*#__PURE__*/React.createElement("textarea", {
    value: form.bio,
    onChange: e => set("bio", e.target.value),
    rows: 4,
    placeholder: "Tell other readers about yourself\u2026",
    className: "w-full resize-none rounded-xl border border-ink-200 px-4 py-3 text-sm outline-none focus:border-brand-500"
  })), /*#__PURE__*/React.createElement("button", {
    disabled: saving,
    className: "rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-700 disabled:opacity-60"
  }, saving ? "Saving…" : "Save changes")));
}
function Field({
  label,
  value,
  onChange,
  placeholder,
  disabled
}) {
  return /*#__PURE__*/React.createElement("label", {
    className: "block"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mb-1.5 block text-sm font-bold text-ink-900"
  }, label), /*#__PURE__*/React.createElement("input", {
    value: value,
    onChange: e => onChange(e.target.value),
    placeholder: placeholder,
    disabled: disabled,
    className: "w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:bg-ink-50 disabled:text-ink-700"
  }));
}
