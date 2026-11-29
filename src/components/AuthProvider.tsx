import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AppError, type OfflineJwtPayload, type Profile } from '../types/auth';
import { getPersistentDeviceId } from '../services/deviceService';
import { verifyOfflineJwt } from '../services/offlineAuth';
import { clearOfflineToken, loadOfflineToken } from '../services/tokenStorage';
import {
  fetchMyProfile,
  refreshMyOfflineToken,
  signInUser,
  signOutUser,
  signUpStudent,
} from '../services/authService';
import { getSupabaseClient } from '../services/supabaseClient';
import { AuthContext, type AuthStatus } from '../hooks/useAuth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [offlinePayload, setOfflinePayload] = useState<OfflineJwtPayload | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const verifyLocalAccess = useCallback(async (currentDeviceId: string): Promise<boolean> => {
    const token = await loadOfflineToken();
    if (!token) {
      return false;
    }

    try {
      const payload = await verifyOfflineJwt(token, currentDeviceId);
      setOfflinePayload(payload);
      setStatus('approved');
      setErrorMessage(null);
      return true;
    } catch (err: unknown) {
      if (err instanceof AppError) {
        if (err.code === 'DEVICE_MISMATCH') {
          await clearOfflineToken();
          setStatus('device_mismatch');
          setErrorMessage(err.message);
          return true;
        }
        if (err.code === 'TOKEN_EXPIRED') {
          setStatus('expired');
          setErrorMessage(err.message);
          return true;
        }
      }
      await clearOfflineToken();
      return false;
    }
  }, []);

  const refreshStatus = useCallback(async (): Promise<void> => {
    setErrorMessage(null);
    const id = deviceId ?? (await getPersistentDeviceId());
    setDeviceId(id);

    // 1. Always try 100% offline JWT verification first
    const handledLocally = await verifyLocalAccess(id);
    if (handledLocally && !navigator.onLine) {
      return;
    }

    // 2. If online and Supabase is configured, sync live profile/token
    try {
      const supabase = await getSupabaseClient();
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        if (!handledLocally) {
          setStatus('unauthenticated');
        }
        return;
      }

      const liveProfile = await fetchMyProfile(data.user.id);
      setProfile(liveProfile);

      if (liveProfile.device_id && liveProfile.device_id !== id) {
        await clearOfflineToken();
        setStatus('device_mismatch');
        setErrorMessage('This account is locked to another device.');
        return;
      }

      if (liveProfile.approval_status === 'pending') {
        setStatus('pending');
        return;
      }
      if (liveProfile.approval_status === 'suspended') {
        await clearOfflineToken();
        setStatus('suspended');
        return;
      }

      const token = await refreshMyOfflineToken();
      const payload = await verifyOfflineJwt(token, id);
      setOfflinePayload(payload);
      setStatus('approved');
    } catch (err: unknown) {
      if (!handledLocally) {
        setStatus('unauthenticated');
      }
      if (err instanceof AppError && err.code !== 'CONFIG_MISSING') {
        setErrorMessage(err.message);
      }
    }
  }, [deviceId, verifyLocalAccess]);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const signIn = async (email: string, password: string): Promise<void> => {
    setErrorMessage(null);
    const id = deviceId ?? (await getPersistentDeviceId());
    setDeviceId(id);

    const liveProfile = await signInUser({ email, password });
    setProfile(liveProfile);

    if (liveProfile.device_id && liveProfile.device_id !== id) {
      setStatus('device_mismatch');
      setErrorMessage('This account is locked to another device.');
      return;
    }

    if (liveProfile.approval_status === 'pending') {
      setStatus('pending');
      return;
    }
    if (liveProfile.approval_status === 'suspended') {
      setStatus('suspended');
      return;
    }

    const token = await refreshMyOfflineToken();
    const payload = await verifyOfflineJwt(token, id);
    setOfflinePayload(payload);
    setStatus('approved');
  };

  const signUp = async (fullName: string, email: string, password: string): Promise<void> => {
    setErrorMessage(null);
    const id = deviceId ?? (await getPersistentDeviceId());
    setDeviceId(id);

    const createdProfile = await signUpStudent({ fullName, email, password }, id);
    setProfile(createdProfile);
    setStatus('pending');
  };

  const signOut = async (): Promise<void> => {
    await signOutUser();
    setProfile(null);
    setOfflinePayload(null);
    setErrorMessage(null);
    setStatus('unauthenticated');
  };

  return (
    <AuthContext.Provider
      value={{
        status,
        deviceId,
        profile,
        offlinePayload,
        errorMessage,
        signIn,
        signUp,
        signOut,
        refreshStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
