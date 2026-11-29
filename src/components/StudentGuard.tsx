import type { ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import { LoadingScreen } from './LoadingScreen';
import { AuthPage } from '../pages/AuthPage';
import { PendingApprovalPage } from '../pages/PendingApprovalPage';

/** Protects student practice labs by requiring a verified device-locked offline JWT. */
export function StudentGuard({ children }: { children: ReactNode }) {
  const { status } = useAuth();

  if (status === 'loading') {
    return <LoadingScreen label="Verifying device access..." />;
  }

  if (status === 'unauthenticated') {
    return <AuthPage />;
  }

  if (
    status === 'pending' ||
    status === 'suspended' ||
    status === 'device_mismatch' ||
    status === 'expired'
  ) {
    return <PendingApprovalPage />;
  }

  return <>{children}</>;
}
