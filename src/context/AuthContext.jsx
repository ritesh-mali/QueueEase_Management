import { useEffect, useState } from 'react';
import { authApi } from '../api/endpoints';
import { AuthContext } from './authContextValue';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('queueease_token'));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('queueease_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('queueease_token')));

  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const me = await authApi.me();
        if (active) {
          setUser(me);
          localStorage.setItem('queueease_user', JSON.stringify(me));
        }
      } catch {
        if (active) {
          localStorage.removeItem('queueease_token');
          localStorage.removeItem('queueease_user');
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [token]);

  const persistSession = (authResponse) => {
    localStorage.setItem('queueease_token', authResponse.token);
    localStorage.setItem('queueease_user', JSON.stringify(authResponse.user));
    setToken(authResponse.token);
    setUser(authResponse.user);
  };

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    persistSession(res);
    return res.user;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    persistSession(res);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('queueease_token');
    localStorage.removeItem('queueease_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
