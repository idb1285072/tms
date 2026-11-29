import { useEffect, useState } from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';

export type ConnectivityState = 'online' | 'offline' | 'syncing';

interface OfflineStatusPillProps {
  isSyncing?: boolean;
}

/** Displays a calm status pill reflecting browser/device connectivity and sync state. */
export function OfflineStatusPill({ isSyncing = false }: OfflineStatusPillProps) {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = (): void => {
      setIsOnline(true);
    };
    const handleOffline = (): void => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const status: ConnectivityState = isSyncing ? 'syncing' : isOnline ? 'online' : 'offline';

  if (status === 'syncing') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700"
      >
        <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        Syncing
      </span>
    );
  }

  if (status === 'offline') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
      >
        <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
        Offline
      </span>
    );
  }

  return (
    <span
      role="status"
      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
    >
      <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
      Online
    </span>
  );
}
