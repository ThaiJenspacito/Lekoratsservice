'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '@/lib/firebase';
import type { Locale } from '@/lib/i18n/types';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  profileReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  ensureUserProfile: (preferredLanguage: Locale) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profileReady, setProfileReady] = useState(false);

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setProfileReady(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const ensureUserProfile = useCallback(
    async (preferredLanguage: Locale) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.emailVerified) {
        return;
      }

      const path = `users/${currentUser.uid}`;
      const profileRef = doc(db, 'users', currentUser.uid);

      try {
        const snap = await getDoc(profileRef);
        const safeName = (
          currentUser.displayName ||
          currentUser.email?.split('@')[0] ||
          'Author'
        )
          .trim()
          .slice(0, 120);
        const safeEmail = (currentUser.email || '').trim().slice(0, 254);

        if (!snap.exists()) {
          await setDoc(profileRef, {
            uid: currentUser.uid,
            displayName: safeName,
            email: safeEmail,
            preferredLanguage,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const existingData = snap.data();
          if (
            existingData.preferredLanguage !== preferredLanguage ||
            existingData.displayName !== safeName
          ) {
            await updateDoc(profileRef, {
              displayName: safeName,
              email: safeEmail,
              preferredLanguage,
              updatedAt: serverTimestamp(),
            });
          }
        }
        setProfileReady(true);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Your browser blocked the sign-in popup. Please allow popups for this site and try again.'
        );
      } else {
        setAuthError(
          error instanceof Error
            ? error.message
            : 'Unable to sign in with Google right now.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        signingIn,
        authError,
        profileReady,
        signInWithGoogle,
        signOutUser,
        ensureUserProfile,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
