import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  logOut,
  signInWithGoogle,
  testConnection,
} from '@/src/lib/firebase';
import {
  createUserAccount,
  getUserAccount,
} from '@/src/services/academyService';
import type { UserAccount } from '@/src/types/academy';
import { useI18n } from '@/src/i18n/I18nContext';

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  account: UserAccount | null;
  isAdmin: boolean;
  isBootstrappedAdmin: boolean;
  signIn: () => Promise<UserAccount | null>;
  signOut: () => Promise<void>;
  refreshAccount: () => Promise<UserAccount | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  const langRef = useRef(lang);
  langRef.current = lang;
  const inFlightRef = useRef<Map<string, Promise<UserAccount | null>>>(new Map());

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [account, setAccount] = useState<UserAccount | null>(null);

  const loadOrCreateAccount = useCallback(async (firebaseUser: User): Promise<UserAccount | null> => {
    const uid = firebaseUser.uid;
    const inflight = inFlightRef.current.get(uid);
    if (inflight) {
      return inflight;
    }

    const promise = (async (): Promise<UserAccount | null> => {
      try {
        const existing = await getUserAccount(uid);
        if (existing) {
          setAccount(existing);
          return existing;
        }
        const isBootstrap =
          firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
          firebaseUser.emailVerified;

        await createUserAccount({
          uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || 'Academy Learner',
          role: isBootstrap ? 'super_admin' : 'student',
          interfaceLanguage: langRef.current,
        });

        const created = await getUserAccount(uid);
        setAccount(created);
        return created;
      } finally {
        inFlightRef.current.delete(uid);
      }
    })();

    inFlightRef.current.set(uid, promise);
    return promise;
  }, []);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setAccount(null);
        setAuthReady(true);
        return;
      }
      try {
        await loadOrCreateAccount(nextUser);
      } catch (err) {
        console.error('Failed to hydrate user account:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, [loadOrCreateAccount]);

  const signIn = useCallback(async () => {
    const firebaseUser = await signInWithGoogle();
    setUser(firebaseUser);
    return loadOrCreateAccount(firebaseUser);
  }, [loadOrCreateAccount]);

  const signOut = useCallback(async () => {
    await logOut();
    setUser(null);
    setAccount(null);
  }, []);

  const refreshAccount = useCallback(async () => {
    if (!auth.currentUser) return null;
    const latest = await getUserAccount(auth.currentUser.uid);
    setAccount(latest);
    return latest;
  }, []);

  const isBootstrappedAdmin =
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  const isAdmin =
    isBootstrappedAdmin ||
    account?.role === 'admin' ||
    account?.role === 'super_admin' ||
    account?.role === 'academic_manager' ||
    account?.role === 'academic_supervisor';

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        account,
        isAdmin,
        isBootstrappedAdmin,
        signIn,
        signOut,
        refreshAccount,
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
