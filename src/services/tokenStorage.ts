import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

const OFFLINE_JWT_KEY = 'mc_offline_jwt';
let memoryToken: string | null = null;

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && typeof window.localStorage.getItem === 'function') {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/** Persists the device-locked offline JWT in Capacitor Preferences (Android) or localStorage (Web). */
export async function saveOfflineToken(token: string): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Preferences.set({ key: OFFLINE_JWT_KEY, value: token });
    return;
  }
  const storage = getSafeStorage();
  if (storage) {
    storage.setItem(OFFLINE_JWT_KEY, token);
    return;
  }
  memoryToken = token;
}

/** Reads the persisted offline JWT if present. */
export async function loadOfflineToken(): Promise<string | null> {
  if (Capacitor.isNativePlatform()) {
    const { value } = await Preferences.get({ key: OFFLINE_JWT_KEY });
    return value;
  }
  const storage = getSafeStorage();
  return storage ? storage.getItem(OFFLINE_JWT_KEY) : memoryToken;
}

/** Clears the persisted offline JWT on sign-out or device mismatch. */
export async function clearOfflineToken(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Preferences.remove({ key: OFFLINE_JWT_KEY });
    return;
  }
  const storage = getSafeStorage();
  if (storage) {
    storage.removeItem(OFFLINE_JWT_KEY);
    return;
  }
  memoryToken = null;
}
