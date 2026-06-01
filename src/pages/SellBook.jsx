import React from "react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createBook, getBook, updateBook } from "../lib/api";
import { CATEGORIES, CONDITIONS } from "../lib/categories";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
export default function SellBook() {
  const {
    user
  } = useAuth();
  const {
    notify
  } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const editId = params.get("edit") ? Number(params.get("edit")) : null;
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    title: "",
    author: "",
    category: CATEGORIES[0].name,
    condition: "Good",
    price: "",
    description: "",
    location: user?.location || "",
    contact: user?.phone || "",
    image: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (editId) {
      getBook(editId).then(b => {
        if (b && b.sellerId === user?.id) {
          setForm({
            title: b.title,
            author: b.author,
            category: b.category,
            condition: b.condition,
            price: String(b.price),
            description: b.description,
            location: b.location,
            contact: b.contact,
            image: b.image
          });
        } else if (b) {
          notify("You can only edit your own listings.", "error");
          navigate("/dashboard");
        }
      });
    }
  }, [editId, user, navigate, notify]);
  const set = (k, v) => setForm(f => ({
    ...f,
    [k]: v
  }));
  const onFile = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      notify("Image must be under 2MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => set("image", reader.result);
    reader.readAsDataURL(file);
  };
  const submit = async e => {
    e.preventDefault();
    if (!user) return;
    setError("");
    if (!form.image) return setError("Please upload a book cover image.");
    if (Number(form.price) <= 0) return setError("Enter a valid price.");
    setLoading(true);
    try {
      const payload = {
        title: form.title,
        author: form.author,
        category: form.category,
        condition: form.condition,
        price: Number(form.price),
        description: form.description,
        location: form.location,
        image: form.image,
        contact: form.contact,
        sellerId: user.id,
        sellerName: user.name
      };
      if (editId) {
        await updateBook(editId, payload);
        notify("Listing updated!", "success");
      } else {
        await createBook(payload);
        notify("Your book is now listed!", "success");
      }
      navigate("/dashboard");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mb-8 animate-float-up"
  }, /*#__PURE__*/React.createElement("h1", {
    className: "font-display text-3xl font-extrabold text-ink-900"
  }, editId ? "Edit your listing" : "Sell a book"), /*#__PURE__*/React.createElement("p", {
    className: "mt-1 text-ink-700"
  }, "Fill in the details below to ", editId ? "update" : "list", " your book.")), error && /*#__PURE__*/React.createElement("div", {
    className: "mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
  }, error), /*#__PURE__*/React.createElement("form", {
    onSubmit: submit,
    className: "space-y-6"
  }, /*#__PURE__*/React.createElement("div", {
    className: "rounded-2xl border border-ink-100 bg-white p-6 shadow-sm"
  }, /*#__PURE__*/React.createElement("label", {
    className: "mb-3 block text-sm font-bold text-ink-900"
  }, "Book cover"), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "aspect-[3/4] w-28 shrink-0 overflow-hidden rounded-xl border border-ink-200 bg-ink-50"
  }, form.image ? /*#__PURE__*/React.createElement("img", {
    src: form.image,
    alt: "preview",
    className: "h-full w-full object-cover"
  }) : /*#__PURE__*/React.createElement("div", {
    className: "flex h-full items-center justify-center text-3xl text-ink-300"
  }, "\uD83D\uDCF7")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("input", {
    ref: fileRef,
    type: "file",
    accept: "image/*",
    onChange: onFile,
    className: "hidden"
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => fileRef.current?.click(),
    className: "rounded-xl bg-brand-50 px-4 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-100"
  }, form.image ? "Change image" : "Upload image"), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-xs text-ink-700"
  }, "JPG or PNG, up to 2MB.")))), /*#__PURE__*/React.createElement("div", {
    className: "space-y-4 rounded-2xl border border-ink-100 bg-white p-6 shadow-sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid gap-4 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Book title",
    value: form.title,
    onChange: v => set("title", v),
    placeholder: "e.g. The Alchemist",
    required: true
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Author",
    value: form.author,
    onChange: v => set("author", v),
    placeholder: "e.g. Paulo Coelho",
    required: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid gap-4 sm:grid-cols-2"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "mb-1.5 block text-sm font-bold text-ink-900"
  }, "Category"), /*#__PURE__*/React.createElement("select", {
    value: form.category,
    onChange: e => set("category", e.target.value),
    className: "w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500"
  }, CATEGORIES.map(c => /*#__PURE__*/React.createElement("option", {
    key: c.id,
    value: c.name
  }, c.icon, " ", c.name)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "mb-1.5 block text-sm font-bold text-ink-900"
  }, "Condition"), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-2"
  }, CONDITIONS.map(c => /*#__PURE__*/React.createElement("button", {
    key: c.value,
    type: "button",
    onClick: () => set("condition", c.value),
    className: `flex-1 rounded-xl border py-3 text-sm font-bold transition ${form.condition === c.value ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-700"}`
  }, c.label))))), /*#__PURE__*/React.createElement("div", {
    className: "grid gap-4 sm:grid-cols-3"
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Price (\u20B9)",
    type: "number",
    value: form.price,
    onChange: v => set("price", v),
    placeholder: "299",
    required: true
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Location",
    value: form.location,
    onChange: v => set("location", v),
    placeholder: "Mumbai, MH",
    required: true
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Contact",
    value: form.contact,
    onChange: v => set("contact", v),
    placeholder: "Phone / email",
    required: true
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "mb-1.5 block text-sm font-bold text-ink-900"
  }, "Description"), /*#__PURE__*/React.createElement("textarea", {
    value: form.description,
    onChange: e => set("description", e.target.value),
    rows: 4,
    required: true,
    placeholder: "Describe the book's condition, edition, any markings\u2026",
    className: "w-full resize-none rounded-xl border border-ink-200 px-4 py-3 text-sm outline-none focus:border-brand-500"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex gap-3"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => navigate(-1),
    className: "rounded-xl border border-ink-200 px-6 py-3 text-sm font-bold text-ink-700 transition hover:bg-ink-50"
  }, "Cancel"), /*#__PURE__*/React.createElement("button", {
    disabled: loading,
    className: "flex-1 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-700 disabled:opacity-60"
  }, loading ? "Saving…" : editId ? "Update listing" : "Publish listing"))));
}
function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required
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
    required: required,
    className: "w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
  }));
}
