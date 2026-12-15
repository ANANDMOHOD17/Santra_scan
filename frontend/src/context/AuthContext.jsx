import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  DEMO_ACCOUNTS,
  getRegisteredDemoUsers,
  saveRegisteredDemoUser,
} from '../lib/demoStore';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('santrascan_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('santrascan_token') || null);
  const [demoMode, setDemoMode] = useState(() => {
    return localStorage.getItem('santrascan_demo_mode') !== 'false';
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const persistSession = (account, sessionToken) => {
    const { password: _pwd, ...safeUser } = account;
    setUser(safeUser);
    setToken(sessionToken);
    localStorage.setItem('santrascan_user', JSON.stringify(safeUser));
    localStorage.setItem('santrascan_token', sessionToken);
    return safeUser;
  };

  // Local browser demo login against built-in demo accounts or locally registered accounts
  const login = async (identifier, password) => {
    const needle = (identifier || '').trim().toLowerCase();
    const allUsers = [...DEMO_ACCOUNTS, ...getRegisteredDemoUsers()];
    const matched = allUsers.find(
      (u) =>
        u.username?.toLowerCase() === needle ||
        u.email?.toLowerCase() === needle ||
        u.phone === needle
    );

    if (!matched || matched.password !== password) {
      return {
        success: false,
        error:
          'Invalid credentials for demo mode. Use 1-Tap Quick Demo Login below or demo password (e.g. operator / operator123).',
      };
    }

    const sessionUser = persistSession(matched, `demo-session-${matched.role}-${Date.now()}`);
    return { success: true, user: sessionUser };
  };

  // Local browser demo registration (no server database in GitHub Pages static mode)
  const register = async ({ full_name, email, phone, password, role = 'operator', preferred_language = 'mr' }) => {
    const rawEmail = email?.trim().toLowerCase() || null;
    const rawPhone = phone?.trim() || null;
    const allUsers = [...DEMO_ACCOUNTS, ...getRegisteredDemoUsers()];

    const duplicate = allUsers.find(
      (u) =>
        (rawEmail && u.email?.toLowerCase() === rawEmail) ||
        (rawPhone && u.phone === rawPhone)
    );
    if (duplicate) {
      return { success: false, error: 'An account with this email or phone already exists in demo storage.' };
    }

    const newAccount = {
      id: Date.now(),
      username: rawPhone || (rawEmail ? rawEmail.split('@')[0] : 'demo_user'),
      email: rawEmail || `user_${rawPhone || Date.now()}@santrascan.demo`,
      phone: rawPhone || '',
      password,
      full_name: full_name.trim(),
      role,
      preferred_language,
      badge: `${role.toUpperCase()} (Browser Demo)`,
    };

    saveRegisteredDemoUser(newAccount);
    const sessionUser = persistSession(newAccount, `demo-session-${role}-${Date.now()}`);
    return { success: true, user: sessionUser };
  };

  // 1-Click quick demo login (disabled when VITE_ENABLE_DEMO_AUTH === 'false')
  const quickSwitchRole = async (role) => {
    if (import.meta.env.VITE_ENABLE_DEMO_AUTH === 'false') {
      throw new Error('Demo quick login is disabled in production builds.');
    }
    const matched = DEMO_ACCOUNTS.find((a) => a.role === role) || DEMO_ACCOUNTS[0];
    return persistSession(matched, `demo-session-${matched.role}-${Date.now()}`);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('santrascan_user');
    localStorage.removeItem('santrascan_token');
  };

  const toggleDemoMode = () => {
    const updated = !demoMode;
    setDemoMode(updated);
    localStorage.setItem('santrascan_demo_mode', updated.toString());
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        quickSwitchRole,
        demoMode,
        toggleDemoMode,
        isOnline,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
