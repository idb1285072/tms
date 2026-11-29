import { Capacitor } from '@capacitor/core';
import { Device } from '@capacitor/device';

const WEB_DEVICE_STORAGE_KEY = 'mc_web_device_id';
let memoryDeviceId: string | null = null;

function generateFallbackId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `web-${crypto.randomUUID()}`;
  }
  return `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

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

/** Captures a persistent device identifier via Capacitor Device on Android or localStorage on Web. */
export async function getPersistentDeviceId(): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    const info = await Device.getId();
    if (info.identifier) {
      return info.identifier;
    }
  }

  const storage = getSafeStorage();
  if (storage) {
    const existing = storage.getItem(WEB_DEVICE_STORAGE_KEY);
    if (existing && existing.length > 0) {
      return existing;
    }
    const created = generateFallbackId();
    storage.setItem(WEB_DEVICE_STORAGE_KEY, created);
    return created;
  }

  memoryDeviceId ??= generateFallbackId();
  return memoryDeviceId;
}
