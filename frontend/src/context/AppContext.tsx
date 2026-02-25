import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { clearSession, getSession, saveSession } from '../lib/auth';

interface AppContextType {
  userId: string | null;
  userEmail: string | null;
  isAdmin: boolean;
  isLoggedIn: boolean;
  login: (userId: string, email: string, isAdmin: boolean) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const session = getSession();
  const [userId, setUserId] = useState<string | null>(session.userId);
  const [userEmail, setUserEmail] = useState<string | null>(session.email);
  const [isAdmin, setIsAdmin] = useState<boolean>(session.isAdmin);

  const login = useCallback((uid: string, email: string, admin: boolean) => {
    saveSession(uid, email, admin);
    setUserId(uid);
    setUserEmail(email);
    setIsAdmin(admin);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUserId(null);
    setUserEmail(null);
    setIsAdmin(false);
  }, []);

  return (
    <AppContext.Provider value={{
      userId,
      userEmail,
      isAdmin,
      isLoggedIn: !!userId,
      login,
      logout,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppProvider');
  return ctx;
}
