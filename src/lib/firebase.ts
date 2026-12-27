import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  enableNetwork,
  initializeFirestore,
  memoryLocalCache,
  persistentLocalCache,
  persistentMultipleTabManager,
  setLogLevel,
  collection,
  getDocsFromServer,
  limit,
  query,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// Reduce SDK internal transient retry noise in browser console while preserving error visibility
setLogLevel('error');

const hasIndexedDb =
  typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';

export const db = initializeFirestore(
  app,
  {
    experimentalAutoDetectLongPolling: true,
    experimentalLongPollingOptions: { timeoutSeconds: 10 },
    localCache: hasIndexedDb
      ? persistentLocalCache({ tabManager: persistentMultipleTabManager() })
      : memoryLocalCache(),
  },
  firebaseConfig.firestoreDatabaseId
);

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    void enableNetwork(db).catch(() => {
      // Non-fatal: Firestore will retry automatically
    });
  });
}

export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

let lastSignOutAtMs = 0;

export async function signInWithGoogle(): Promise<User> {
  lastSignOutAtMs = 0;
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function logOut(): Promise<void> {
  lastSignOutAtMs = Date.now();
  await firebaseSignOut(auth);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth.currentUser;
  const errMessage = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: errMessage,
    operationType,
    path,
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData.map((p) => ({
          providerId: p.providerId,
          displayName: p.displayName,
          email: p.email,
          photoUrl: p.photoURL,
        })) ?? [],
    },
  };
  const abortedBySignOut =
    !currentUser &&
    lastSignOutAtMs > 0 &&
    Date.now() - lastSignOutAtMs < 4000 &&
    errMessage.toLowerCase().includes('permission');
  if (!abortedBySignOut) {
    console.error('Firestore Error:', JSON.stringify(errInfo));
  }
  throw new Error(JSON.stringify(errInfo));
}

export function parseFirestoreErrorMessage(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed.error === 'string') {
      if (parsed.error.toLowerCase().includes('permission')) {
        return 'You do not have permission to perform this action on the requested record.';
      }
      if (parsed.error.toLowerCase().includes('offline')) {
        return 'Connection lost. Please check your internet connection and retry.';
      }
      return parsed.error;
    }
  } catch {
    // plain message
  }
  return raw;
}

let pendingConnectionCheck: Promise<boolean> | null = null;

export async function testConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  if (pendingConnectionCheck) {
    return pendingConnectionCheck;
  }

  const q = query(collection(db, 'programs'), limit(1));
  pendingConnectionCheck = (async () => {
    try {
      await getDocsFromServer(q);
      return true;
    } catch {
      try {
        await new Promise<void>((resolve) => setTimeout(resolve, 1200));
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          return false;
        }
        await getDocsFromServer(q);
        return true;
      } catch (err) {
        if (err instanceof Error && (err.message.includes('offline') || err.message.includes('unavailable'))) {
          console.warn('Firestore connection check failed:', err.message);
        }
        return false;
      }
    } finally {
      pendingConnectionCheck = null;
    }
  })();

  return pendingConnectionCheck;
}

export const BOOTSTRAPPED_ADMIN_EMAIL = 'abumahdi.harazi@gmail.com';
