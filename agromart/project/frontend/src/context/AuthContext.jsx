import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getToken, setToken as persistToken } from '../api/client';
import { fetchMe } from '../api/users';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // UserResponse from /api/users/me
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const me = await fetchMe();
      setUser(me);
      return me;
    } catch (err) {
      // Invalid/expired token
      persistToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  /** Called after a successful /api/auth/google or /api/auth/phone call. */
  const applyAuthResponse = useCallback(
    async (authResponse) => {
      persistToken(authResponse.accessToken);
      await refreshUser();
    },
    [refreshUser]
  );

  const logout = useCallback(() => {
    persistToken(null);
    setUser(null);
  }, []);

  const roles = user?.roles || [];
  const isBuyer = roles.includes('BUYER');
  const isSeller = roles.includes('SELLER');
  const isAdmin = roles.includes('ADMIN');

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    roles,
    isBuyer,
    isSeller,
    isAdmin,
    applyAuthResponse,
    refreshUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
