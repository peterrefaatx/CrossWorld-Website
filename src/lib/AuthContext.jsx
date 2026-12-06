import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { api, clearCache } from '@/api/apiClient';
import { logger } from '@/lib/logger';

const AuthContext = createContext();

const STORAGE_USER_KEY = 'cw_admin_user_session';
const STORAGE_TOKEN_KEY = 'auth_token';

// Safe client-side JWT payload decoder for synchronous instant session recovery
const parseJwtPayload = (token) => {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(json);
    // exp is in seconds: check if expired
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
};

// Synchronous initial auth state for zero-FOUC and instant PWA standalone restore
const getInitialAuthState = () => {
  try {
    if (typeof window === 'undefined') {
      return { user: null, isAuthenticated: false, isLoadingAuth: false };
    }

    const token = localStorage.getItem(STORAGE_TOKEN_KEY);
    if (!token) {
      return { user: null, isAuthenticated: false, isLoadingAuth: false };
    }

    const payload = parseJwtPayload(token);
    // If token is malformed or expired, flush it
    if (!payload) {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      localStorage.removeItem(STORAGE_USER_KEY);
      localStorage.removeItem('token_expiry');
      return { user: null, isAuthenticated: false, isLoadingAuth: false };
    }

    // Try reading cached full user object from localStorage
    const rawUser = localStorage.getItem(STORAGE_USER_KEY);
    let parsedUser = null;
    if (rawUser) {
      try {
        parsedUser = JSON.parse(rawUser);
      } catch {}
    }

    // Fall back to decoded JWT payload if full user object is not yet saved
    const activeUser = (parsedUser && parsedUser.id)
      ? parsedUser
      : {
          id: payload.id,
          email: payload.email,
          role: payload.role || 'admin',
          full_name: payload.full_name || payload.email || 'Administrator',
        };

    // Ensure session is stored for future boots
    try {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(activeUser));
    } catch {}

    return {
      user: activeUser,
      isAuthenticated: true,
      isLoadingAuth: false,
    };
  } catch {}
  return {
    user: null,
    isAuthenticated: false,
    isLoadingAuth: false,
  };
};

export const AuthProvider = ({ children }) => {
  const initial = getInitialAuthState();
  const [user, setUser] = useState(initial.user);
  const [isAuthenticated, setIsAuthenticated] = useState(initial.isAuthenticated);
  const [isLoadingAuth, setIsLoadingAuth] = useState(initial.isLoadingAuth);
  const [authError, setAuthError] = useState(null);
  const [wasExplicitLogout, setWasExplicitLogout] = useState(false);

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
        setUser((prevUser) => {
          if (prevUser?.id && String(prevUser.id) !== String(currentUser.id)) {
            clearCache();
          }
          return currentUser;
        });
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(currentUser));
      }
      setIsLoadingAuth(false);
    } catch (error) {
      logger.warn('Auth validation note:', error?.message || error);
      setIsLoadingAuth(false);

      // ONLY clear credentials if server explicitly rejected the token as 401 Unauthorized or 403 Forbidden.
      // Transient network drops, Render sleeping wake-up (502/503), offline mode MUST NOT log the user out!
      const status = error?.status || error?.response?.status;
      if (status === 401 || status === 403) {
        clearCache();
        setIsAuthenticated(false);
        setUser(null);
        localStorage.removeItem(STORAGE_TOKEN_KEY);
        localStorage.removeItem(STORAGE_USER_KEY);
        localStorage.removeItem('token_expiry');
        localStorage.removeItem('cw_team_auth_session_v6');
        localStorage.removeItem('cw_team_jwt');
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

  // Synchronize auth expiry, account switches, and cross-tab logout immediately
  useEffect(() => {
    const syncOut = () => {
      clearCache();
      setUser(null);
      setIsAuthenticated(false);
    };

    const handleStorage = (e) => {
      if (
        e.key === STORAGE_TOKEN_KEY ||
        e.key === STORAGE_USER_KEY ||
        e.key === 'cw_auth_logout_ts'
      ) {
        clearCache();
        const nextState = getInitialAuthState();
        setUser(nextState.user);
        setIsAuthenticated(nextState.isAuthenticated);
        if (nextState.isAuthenticated) {
          checkAuth();
        }
      }
    };

    window.addEventListener('cw:auth-expired', syncOut);
    window.addEventListener('cw:auth-cleared', syncOut);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('cw:auth-expired', syncOut);
      window.removeEventListener('cw:auth-cleared', syncOut);
      window.removeEventListener('storage', handleStorage);
    };
  }, [checkAuth]);

  const login = async (email, password, deviceId, deviceName) => {
    try {
      const data = await api.auth.login(email, password, deviceId, deviceName);
      if (data.status === 'success' && data.user) {
        clearCache();
        setWasExplicitLogout(false);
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
        clearCache();
        setWasExplicitLogout(false);
        setUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data.user));
      }
      return data;
    } catch (error) {
      throw error;
    }
  };

  const logout = useCallback(() => {
    clearCache();
    setWasExplicitLogout(true);
    setUser(null);
    setIsAuthenticated(false);
    setAuthError(null);
    localStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem('cw_team_auth_session_v6');
    localStorage.removeItem('cw_team_jwt');
    api.auth.logout();
  }, []);

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      isLoadingAuth,
      authError,
      wasExplicitLogout,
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
