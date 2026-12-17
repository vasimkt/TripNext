import { createContext, useContext, useEffect, useState } from 'react';
import { api, getAuthToken, setAuthToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [agency, setAgency] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setAgency(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.getMe();
      setUser(res.data.user);
      setAgency(res.data.agency || null);
    } catch (_err) {
      setAuthToken(null);
      setUser(null);
      setAgency(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSession();
  }, []);

  const login = async (credentials) => {
    const res = await api.login(credentials);
    setAuthToken(res.data.token);
    setUser(res.data.user);
    setAgency(res.data.agency || null);
    return res.data;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    setAuthToken(res.data.token);
    setUser(res.data.user);
    setAgency(res.data.agency || null);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (_err) {
      // Ignore network errors on logout
    }
    setAuthToken(null);
    setUser(null);
    setAgency(null);
  };

  const refreshProfile = async () => {
    await loadSession();
  };

  return (
    <AuthContext.Provider
      value={{ user, agency, loading, login, register, logout, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
