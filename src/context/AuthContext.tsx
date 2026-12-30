import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  testFirestoreConnection,
} from '../lib/firebase';
import type { UserProfile } from '../types';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function ensureUserProfile(user: FirebaseUser): Promise<UserProfile> {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  const now = new Date().toISOString();
  const isBootstrap =
    Boolean(user.emailVerified) &&
    user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

  if (snap.exists()) {
    const existing = snap.data() as UserProfile;
    // Upgrade bootstrap admin if profile existed before with lower role
    if (isBootstrap && existing.role !== 'admin') {
      const upgraded: UserProfile = {
        ...existing,
        role: 'admin',
        active: true,
        updatedAt: now,
      };
      await setDoc(ref, upgraded);
      return upgraded;
    }
    return existing;
  }

  const created: UserProfile = {
    uid: user.uid,
    name: user.displayName || user.email?.split('@')[0] || 'Pharmacy User',
    email: user.email || '',
    role: isBootstrap ? 'admin' : 'customer',
    active: true,
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(ref, created);
  return created;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);
      if (user) {
        try {
          const p = await ensureUserProfile(user);
          setProfile(p);
        } catch (err) {
          console.error('Failed to load user profile:', err);
          setAuthError('Could not load your account profile. Please try signing in again.');
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const signInWithGoogle = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in failed.';
      if (!/popup-closed-by-user/i.test(message)) {
        setAuthError('Sign-in was interrupted. Please allow popups and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (!auth.currentUser) return;
    const p = await ensureUserProfile(auth.currentUser);
    setProfile(p);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        authReady,
        authError,
        signingIn,
        signInWithGoogle,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
