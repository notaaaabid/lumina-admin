'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AdminUser } from '@/types';
import { mockAdminUser } from '@/lib/mock-data/mockData';

export interface AuthContextType {
  isSignedIn: boolean;
  isLoaded: boolean;
  user: AdminUser | null;
  needsMfa: boolean;
  mfaEmail: string | null;
  signIn: (email: string, password: string, remember?: boolean) => Promise<{ success: boolean; requiresMfa?: boolean; error?: string }>;
  verifyMfa: (code: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  simulateState: (state: 'normal' | 'disabled' | 'expired' | 'permission_denied') => void;
  currentSimulatedState: 'normal' | 'disabled' | 'expired' | 'permission_denied';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isSignedIn, setIsSignedIn] = useState<boolean>(true); // default logged in for admin preview
  const [isLoaded, setIsLoaded] = useState<boolean>(true);
  const [user, setUser] = useState<AdminUser | null>(mockAdminUser);
  const [needsMfa, setNeedsMfa] = useState<boolean>(false);
  const [mfaEmail, setMfaEmail] = useState<string | null>(null);
  const [currentSimulatedState, setCurrentSimulatedState] = useState<'normal' | 'disabled' | 'expired' | 'permission_denied'>('normal');

  useEffect(() => {
    // Check local session state
    const savedAuth = typeof window !== 'undefined' ? localStorage.getItem('autilearn_admin_auth') : null;
    if (savedAuth === 'false') {
      setIsSignedIn(false);
      setUser(null);
    } else {
      setIsSignedIn(true);
      setUser(mockAdminUser);
    }
    setIsLoaded(true);
  }, []);

  const signIn = async (email: string, password: string, remember: boolean = true) => {
    await new Promise((resolve) => setTimeout(resolve, 600));

    if (!email || !password) {
      return { success: false, error: 'Please provide both email and password.' };
    }

    // Specific credential checks
    if (email === 'disabled@autilearn.org') {
      return { success: false, error: 'This administrator account has been disabled. Contact system supervisor.' };
    }

    if (password !== 'admin123' && password !== 'autilearn2026' && password.length < 6) {
      return { success: false, error: 'Invalid administrator credentials. Please check your password.' };
    }

    // Trigger 2-step verification requirement
    setNeedsMfa(true);
    setMfaEmail(email);
    return { success: true, requiresMfa: true };
  };

  const verifyMfa = async (code: string) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (code.trim() !== '123456' && code.trim().length !== 6) {
      return { success: false, error: 'Invalid 6-digit verification code. (Hint for demo: Use 123456)' };
    }

    setNeedsMfa(false);
    setIsSignedIn(true);
    setUser(mockAdminUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem('autilearn_admin_auth', 'true');
    }
    return { success: true };
  };

  const signOut = async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    setIsSignedIn(false);
    setUser(null);
    setNeedsMfa(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('autilearn_admin_auth', 'false');
    }
  };

  const simulateState = (state: 'normal' | 'disabled' | 'expired' | 'permission_denied') => {
    setCurrentSimulatedState(state);
    if (state === 'disabled' || state === 'expired') {
      setIsSignedIn(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isSignedIn,
        isLoaded,
        user,
        needsMfa,
        mfaEmail,
        signIn,
        verifyMfa,
        signOut,
        simulateState,
        currentSimulatedState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return {
    isSignedIn: context.isSignedIn,
    isLoaded: context.isLoaded,
    userId: context.user?.id || null,
    signOut: context.signOut,
    needsMfa: context.needsMfa,
    mfaEmail: context.mfaEmail,
    signIn: context.signIn,
    verifyMfa: context.verifyMfa,
    simulateState: context.simulateState,
    currentSimulatedState: context.currentSimulatedState,
  };
}

export function useUser() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useUser must be used within an AuthProvider');
  }
  return {
    user: context.user,
    isLoaded: context.isLoaded,
    isSignedIn: context.isSignedIn,
  };
}
