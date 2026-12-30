import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAP_ADMIN_EMAIL = 'nitinsingh2308@gmail.com';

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
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function friendlyErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  try {
    const parsed = JSON.parse(raw) as FirestoreErrorInfo;
    if (parsed.error && /permission/i.test(parsed.error)) {
      return `Access restricted for this action (${parsed.path || 'record'}). Please check your assigned role.`;
    }
    if (parsed.error && /quota/i.test(parsed.error)) {
      return 'Database daily quota reached. Please try again after midnight Pacific.';
    }
    if (parsed.error) return parsed.error;
  } catch {
    // Plain error message
  }
  if (/permission-denied|insufficient permissions/i.test(raw)) {
    return 'Access restricted for your role. Contact the pharmacy owner if you need access.';
  }
  if (/quota/i.test(raw)) {
    return 'Database daily quota reached. Quota resets daily at midnight Pacific.';
  }
  return raw;
}

let connectionTested = false;
export async function testFirestoreConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function makeId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatINR(amount: number, currency = '₹'): string {
  const val = Number.isFinite(amount) ? amount : 0;
  return `${currency}${val.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function daysUntil(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00`).getTime();
  if (Number.isNaN(target)) return 9999;
  const now = new Date(`${todayISO()}T00:00:00`).getTime();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

export function computeBatchStatus(
  quantity: number,
  expiryDate: string,
  currentStatus: string,
  reorderLevel: number
): 'active' | 'low' | 'blocked' | 'expired' | 'depleted' {
  if (currentStatus === 'blocked') return 'blocked';
  if (quantity <= 0) return 'depleted';
  if (daysUntil(expiryDate) <= 0) return 'expired';
  if (quantity <= reorderLevel) return 'low';
  return 'active';
}

export function exportCsvFile(filename: string, headers: string[], rows: (string | number | boolean)[][]) {
  const escape = (v: string | number | boolean) => {
    const s = String(v ?? '');
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
