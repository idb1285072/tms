import { createContext, useContext } from 'react';
import type { OfflineJwtPayload, Profile } from '../types/auth';

export type AuthStatus =
  | 'loading'
  | 'unauthenticated'
  | 'pending'
  | 'suspended'
  | 'device_mismatch'
  | 'expired'
  | 'approved';

export interface AuthContextValue {
  status: AuthStatus;
  deviceId: string | null;
  profile: Profile | null;
  offlinePayload: OfflineJwtPayload | null;
  errorMessage: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (fullName: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshStatus: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
