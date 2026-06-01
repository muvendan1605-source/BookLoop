import React from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as api from "../lib/api";
const Ctx = /*#__PURE__*/createContext(null);
export function AuthProvider({
  children
}) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.initStore();
    setUser(api.getCurrentUser());
    setLoading(false);
  }, []);
  const login = useCallback(async (email, password) => {
    const {
      user
    } = await api.login(email, password);
    setUser(user);
  }, []);
  const register = useCallback(async data => {
    const {
      user
    } = await api.register(data);
    setUser(user);
  }, []);
  const logout = useCallback(() => {
    api.logout();
    setUser(null);
  }, []);
  const refresh = useCallback(u => setUser(u), []);
  const value = useMemo(() => ({
    user,
    loading,
    login,
    register,
    logout,
    refresh
  }), [user, loading, login, register, logout, refresh]);
  return /*#__PURE__*/React.createElement(Ctx.Provider, {
    value: value
  }, children);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
