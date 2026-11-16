import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { api } from '@/api/apiClient';

const AuthContext = createContext();

const STORAGE_USER_KEY = 'cw_admin_user_session';
const STORAGE_TOKEN_KEY = 'auth_token';

// Synchronous initial auth state for zero-FOUC and instant PWA standalone restore
const getInitialAuthState = () => {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_TOKEN_KEY) : null;
    const rawUser = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_USER_KEY) : null;
    if (token && rawUser) {
      const parsedUser = JSON.parse(rawUser);
      if (parsedUser && parsedUser.id) {
        return {
          user: parsedUser,
          isAuthenticated: true,
          isLoadingAuth: false,
        };
      }
    }
  } catch {}
  return {
    user: null,
    isAuthenticated: false,
    isLoadingAuth: typeof window !== 'undefined' && Boolean(localStorage.getItem(STORAGE_TOKEN_KEY)),
  };
};

export const AuthProvider = ({ children }) => {
  const initial = getInitialAuthState();
  const [user, setUser] = useState(initial.user);
  const [isAuthenticated, setIsAuthenticated] = useState(initial.isAuthenticated);
  const [isLoadingAuth, setIsLoadingAuth] = useState(initial.isLoadingAuth);
  const [authError, setAuthError] = useState(null);

  const checkAuth = useCallback(async () => {
    try {
      const token = localStorage.getItem(STORAGE_TOKEN_KEY);
      
      if (!token) {
        setIsLoadingAuth(false);
        setIsAuthenticated(false);
        setUser(null);
        return;
      }

      // If user was already restored from localStorage, keep them authenticated while validating
      const currentUser = await api.auth.me();
      if (currentUser && currentUser.id) {
        setUser(currentUser);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(currentUser));
      }
      setIsLoadingAuth(false);
    } catch (error) {
      console.warn('Auth validation note:', error?.message || error);
      setIsLoadingAuth(false);

      // ONLY clear credentials if server explicitly rejected the token as 401 Unauthorized or 403 Forbidden.
      // Transient network drops, Render sleeping wake-up (502/503), offline mode MUST NOT log the user out!
      const status = error?.status || error?.response?.status;
      if (status === 401 || status === 403) {
        setIsAuthenticated(false);
        setUser(null);
        localStorage.removeItem(STORAGE_TOKEN_KEY);
        localStorage.removeItem(STORAGE_USER_KEY);
        localStorage.removeItem('token_expiry');
      } else {
        // Network error / server spin-up: preserve existing session from localStorage
        const savedUser = localStorage.getItem(STORAGE_USER_KEY);
        if (savedUser) {
          try {
            setUser(JSON.parse(savedUser));
            setIsAuthenticated(true);
          } catch {}
        }
      }
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email, password, deviceId, deviceName) => {
    try {
      const data = await api.auth.login(email, password, deviceId, deviceName);
      if (data.status === 'success' && data.user) {
        setUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data.user));
      }
      return data;
    } catch (error) {
      throw error;
    }
  };

  const verify2FA = async ({ tempToken, code, deviceId, deviceName, trustDevice }) => {
    try {
      const data = await api.auth.verify2FA({ tempToken, code, deviceId, deviceName, trustDevice });
      if (data.status === 'success' && data.user) {
        setUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data.user));
      }
      return data;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem(STORAGE_USER_KEY);
    api.auth.logout();
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      isLoadingAuth,
      authError,
      login,
      verify2FA,
      logout,
      checkAuth
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
