import React, { createContext, useState, useEffect, useCallback } from 'react';
import { getAuthToken, getRefreshToken, clearAllSecure, getSecurely, storeSecurely, KEYS } from '../../utils/security';
import { logout as apiLogout } from '../auth';

export const AuthContext = createContext({
  user: null,
  children: [],
  isAuthenticated: false,
  isLoading: true,
  activeChild: null,
  login: async () => {},
  logout: async () => {},
  setChildren: () => {},
  setActiveChild: () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userChildren, setUserChildren] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeChild, setActiveChildState] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const token = await getAuthToken();
      const refreshToken = await getRefreshToken();
      if (token && refreshToken) {
        const storedNidHash = await getSecurely(KEYS.PARENT_NID_HASH);
        setUser({ nidHash: storedNidHash, hasPin: true });
        setIsAuthenticated(true);
        const storedChildId = await getSecurely(KEYS.ACTIVE_CHILD_ID);
        if (storedChildId) {
          setActiveChildState(storedChildId);
        }
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setIsLoading(false);
    }
  }

  const login = useCallback(async (userData, token, refreshToken) => {
    setUser(userData);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch (e) {
    }
    setUser(null);
    setUserChildren([]);
    setActiveChildState(null);
    setIsAuthenticated(false);
  }, []);

  const setChildren = useCallback((childrenList) => {
    setUserChildren(childrenList);
  }, []);

  const setActiveChild = useCallback(async (child) => {
    setActiveChildState(child);
    if (child?.id) {
      await storeSecurely(KEYS.ACTIVE_CHILD_ID, child.id);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    await checkAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        children: userChildren,
        isAuthenticated,
        isLoading,
        activeChild,
        login,
        logout,
        setChildren,
        setActiveChild,
        refreshUser,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
