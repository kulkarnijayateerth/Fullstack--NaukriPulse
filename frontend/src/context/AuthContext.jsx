import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  api,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));
  const skipNextHydrationRef = useRef(false);

  const persistSession = useCallback((nextToken, nextUser) => {
    skipNextHydrationRef.current = true;
    if (nextToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      setToken(nextToken);
    }
    if (nextUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
    }
    setLoading(false);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrateUser() {
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      if (skipNextHydrationRef.current) {
        skipNextHydrationRef.current = false;
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await api.getMe();
        if (active && res?.user) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
          setUser(res.user);
        }
      } catch (err) {
        if (active && err?.status === 401) {
          logout();
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    hydrateUser();
    return () => {
      active = false;
    };
  }, [token, logout]);

  const login = useCallback(
    async ({ email, password, role }) => {
      const payload = { email, password };
      if (role) payload.role = role;
      const res = await api.login(payload);
      persistSession(res.token, res.user);
      return res;
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ name, email, password, role }) => {
      const res = await api.register({ name, email, password, role });
      persistSession(res.token, res.user);
      return res;
    },
    [persistSession]
  );

  const updateProfile = useCallback(
    async (updates) => {
      const res = await api.updateMe(updates);
      persistSession(res.token || token, res.user);
      return res;
    },
    [persistSession, token]
  );

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
