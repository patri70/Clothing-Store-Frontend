import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback, useRef } from 'react';
import API_BASE from '../utils/api';

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  permissions: string[];
  token?: string;
}

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  token: string | null;
  googleLogin: (email: string) => Promise<boolean>;
  forgotPassword: (email: string) => Promise<boolean>;
  resetPassword: (token: string, newPassword: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const INACTIVITY_TIMEOUT = 10*60 * 1000; // 40 seconds

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('vanes_user');
    localStorage.removeItem('vanes_token');
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  const resetTimer = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (token) {
      timeoutRef.current = setTimeout(() => {
        console.log('Logging out due to inactivity');
        logout();
      }, INACTIVITY_TIMEOUT);
    }
  }, [token, logout]);

  useEffect(() => {
    const savedUser = localStorage.getItem('vanes_user');
    const savedToken = localStorage.getItem('vanes_token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
  }, []);

  useEffect(() => {
    if (token) {
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
      events.forEach(event => document.addEventListener(event, resetTimer));
      resetTimer();

      return () => {
        events.forEach(event => document.removeEventListener(event, resetTimer));
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      };
    }
  }, [token, resetTimer]);

  const login = (userData: User) => {
    const { token, ...info } = userData;
    setUser(info);
    setToken(token || null);
    localStorage.setItem('vanes_user', JSON.stringify(info));
    if (token) localStorage.setItem('vanes_token', token);
  };

  const googleLogin = async (email: string) => {
    const response = await fetch(`${API_BASE}/api/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, googleId: 'mock_google_id' }),
    });

    if (response.ok) {
      const data = await response.json();
      localStorage.setItem('vanes_token', data.accessToken);
      localStorage.setItem('vanes_user', JSON.stringify(data));
      setUser(data);
      setToken(data.accessToken);
      return true;
    }
    return false;
  };

  const forgotPassword = async (email: string) => {
    const response = await fetch(`${API_BASE}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return response.ok;
  };

  const resetPassword = async (token: string, newPassword: string) => {
    const response = await fetch(`${API_BASE}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword }),
    });
    return response.ok;
  };

  const isAdmin = user?.role === 'ROLE_ADMIN';

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, isAdmin, token, googleLogin, forgotPassword, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
