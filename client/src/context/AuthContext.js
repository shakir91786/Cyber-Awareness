import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext(null);

// ─── Local (offline) auth helpers ────────────────────────────────────────────
const USERS_KEY = 'cg_users';
const hashPwd   = (p) => btoa(unescape(encodeURIComponent(p + '_cg_salt')));

const getLocalUsers = () => {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); } catch { return []; }
};
const saveLocalUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

const ensureDefaults = () => {
  let users = getLocalUsers();
  const has = (u) => users.some(x => x.username === u);
  if (!has('demo')) {
    users.push({ id: 'demo', username: 'demo', email: 'demo@cyberguard.local', password: hashPwd('demo123'), role: 'user', totalScore: 850, completedLevels: [1, 2, 3, 4, 5], badges: ['FIRST_BLOOD', 'DEFENDER'], totalAttempts: 42, totalCorrect: 34 });
  }
  if (!has('admin')) {
    users.push({ id: 'admin', username: 'admin', email: 'admin@cyberguard.local', password: hashPwd('admin123'), role: 'admin', totalScore: 0, completedLevels: [], badges: [], totalAttempts: 0, totalCorrect: 0 });
  }
  saveLocalUsers(users);
};

const localLogin = (username, password) => {
  ensureDefaults();
  const users = getLocalUsers();
  const user  = users.find(u => u.username === username && u.password === hashPwd(password));
  if (!user) throw new Error('Invalid credentials');
  const { password: _, ...safe } = user;
  return safe;
};

const localRegister = (username, email, password) => {
  ensureDefaults();
  const users = getLocalUsers();
  if (users.find(u => u.username === username)) throw new Error('Username already exists');
  if (users.find(u => u.email === email))       throw new Error('Email already registered');
  if (password.length < 6)                      throw new Error('Password must be at least 6 characters');
  const newUser = {
    id: Date.now().toString(), username, email,
    password: hashPwd(password), role: 'user',
    totalScore: 0, completedLevels: [], badges: [],
    totalAttempts: 0, totalCorrect: 0,
  };
  saveLocalUsers([...users, newUser]);
  const { password: _, ...safe } = newUser;
  return safe;
};

const localUpdateUser = (id, updates) => {
  const users   = getLocalUsers();
  const idx     = users.findIndex(u => u.id === id || u.username === id);
  if (idx === -1) return;
  users[idx] = { ...users[idx], ...updates };
  saveLocalUsers(users);
};
// ─────────────────────────────────────────────────────────────────────────────

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    ensureDefaults();
    const saved = localStorage.getItem('cyberguard_user');
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch {}
    }
    setLoading(false);
  }, []);

  const persistUser = (u) => {
    setUser(u);
    localStorage.setItem('cyberguard_user', JSON.stringify(u));
  };

  const login = async (username, password) => {
    // 1️⃣ Try real API
    try {
      const { data } = await authAPI.login({ username, password });
      localStorage.setItem('cyberguard_token', data.token);
      persistUser(data.user);
      setOffline(false);
      return data;
    } catch (apiErr) {
      // 2️⃣ Offline fallback (API unreachable or network error)
      const isNetworkErr = !apiErr.response; // no response = server down
      if (isNetworkErr) {
        try {
          const u = localLogin(username, password);
          localStorage.setItem('cyberguard_token', 'offline_token');
          persistUser(u);
          setOffline(true);
          return { user: u, token: 'offline_token' };
        } catch (localErr) {
          throw new Error(localErr.message);
        }
      }
      // Server returned 401/400 → real wrong credentials
      throw new Error(apiErr.response?.data?.message || 'Invalid credentials');
    }
  };

  const register = async (username, email, password) => {
    try {
      const { data } = await authAPI.register({ username, email, password });
      localStorage.setItem('cyberguard_token', data.token);
      persistUser(data.user);
      setOffline(false);
      return data;
    } catch (apiErr) {
      const isNetworkErr = !apiErr.response;
      if (isNetworkErr) {
        try {
          const u = localRegister(username, email, password);
          localStorage.setItem('cyberguard_token', 'offline_token');
          persistUser(u);
          setOffline(true);
          return { user: u, token: 'offline_token' };
        } catch (localErr) {
          throw new Error(localErr.message);
        }
      }
      throw new Error(apiErr.response?.data?.message || 'Registration failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('cyberguard_token');
    localStorage.removeItem('cyberguard_user');
    setUser(null);
  };

  const updateUser = (updates) => {
    const updated = { ...user, ...updates };
    persistUser(updated);
    // Sync to local store so login persists score changes
    if (offline || !localStorage.getItem('cyberguard_token')?.startsWith('ey')) {
      localUpdateUser(user.id || user.username, updates);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, offline, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
