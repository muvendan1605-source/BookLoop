import React from "react";
import { createContext, useCallback, useContext, useState } from "react";
const Ctx = /*#__PURE__*/createContext(null);
export function ToastProvider({
  children
}) {
  const [toasts, setToasts] = useState([]);
  const notify = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, {
      id,
      message,
      type
    }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);
  const styles = {
    success: "bg-emerald-600",
    error: "bg-rose-600",
    info: "bg-ink-800"
  };
  const icons = {
    success: "✓",
    error: "!",
    info: "i"
  };
  return /*#__PURE__*/React.createElement(Ctx.Provider, {
    value: {
      notify
    }
  }, children, /*#__PURE__*/React.createElement("div", {
    className: "fixed bottom-5 left-1/2 z-[100] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4"
  }, toasts.map(t => /*#__PURE__*/React.createElement("div", {
    key: t.id,
    className: `animate-float-up flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${styles[t.type]}`
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex h-5 w-5 items-center justify-center rounded-full bg-white/25 text-xs font-bold"
  }, icons[t.type]), t.message))));
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
