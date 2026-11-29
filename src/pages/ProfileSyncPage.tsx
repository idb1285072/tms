import { useCallback, useEffect, useState } from 'react';
import {
  CloudDownload,
  CloudUpload,
  LogOut,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getStorageAdapter } from '../storage/storageAdapter';
import { syncContentPacks } from '../sync/packSyncService';
import { flushSyncQueue } from '../sync/syncQueueService';
import type { StoredPackRecord } from '../types/content';
import { AuthPage } from './AuthPage';

export function ProfileSyncPage() {
  const { status, profile, offlinePayload, deviceId, refreshStatus, signOut } = useAuth();
  const [packs, setPacks] = useState<StoredPackRecord[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const loadLocalSummary = useCallback(async (): Promise<void> => {
    const storage = getStorageAdapter();
    const [storedPacks, pending] = await Promise.all([
      storage.getAllPacks(),
      storage.getPendingSyncItems(),
    ]);
    setPacks(storedPacks);
    setPendingCount(pending.length);
  }, []);

  useEffect(() => {
    void loadLocalSummary();
  }, [loadLocalSummary]);

  if (status === 'unauthenticated') {
    return <AuthPage />;
  }

  const displayName = profile?.full_name ?? offlinePayload?.full_name ?? 'Student';
  const expiryDate = offlinePayload
    ? new Date(offlinePayload.exp * 1000).toLocaleDateString()
    : 'Not issued';

  const handlePackSync = async (): Promise<void> => {
    if (!deviceId) return;
    setSyncing(true);
    setSyncMessage(null);
    try {
      const summary = await syncContentPacks(deviceId);
      await loadLocalSummary();
      setSyncMessage(
        `Synced: ${String(summary.downloadedCount)} downloaded, ${String(summary.skippedCount)} up to date.`
      );
    } catch (err: unknown) {
      setSyncMessage(err instanceof Error ? err.message : 'Pack sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleQueueUpload = async (): Promise<void> => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const { uploadedCount } = await flushSyncQueue();
      await loadLocalSummary();
      setSyncMessage(`Uploaded ${String(uploadedCount)} offline attempt(s).`);
    } catch (err: unknown) {
      setSyncMessage(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900">{displayName}</h1>
            <p className="text-xs text-slate-500 capitalize">Status: {status.replace('_', ' ')}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              status === 'approved'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {status === 'approved' ? 'Verified' : 'Restricted'}
          </span>
        </div>

        <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Smartphone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="truncate font-mono">Device: {deviceId ?? 'Unknown'}</span>
          </div>
          <p>Offline Token Valid Until: {expiryDate}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              void refreshStatus();
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white active:scale-[0.98]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh Auth
          </button>
          <button
            type="button"
            onClick={() => {
              void signOut();
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 active:scale-[0.98]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Offline Content &amp; Queue</h2>
          <span className="text-xs font-medium text-slate-500">
            {pendingCount} pending upload{pendingCount === 1 ? '' : 's'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={syncing || status !== 'approved'}
            onClick={() => {
              void handlePackSync();
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white active:scale-[0.98] disabled:opacity-50"
          >
            <CloudDownload className="h-4 w-4" aria-hidden="true" />
            Download Packs
          </button>
          <button
            type="button"
            disabled={syncing || pendingCount === 0}
            onClick={() => {
              void handleQueueUpload();
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 active:scale-[0.98] disabled:opacity-50"
          >
            <CloudUpload className="h-4 w-4" aria-hidden="true" />
            Upload Progress
          </button>
        </div>

        {syncMessage && (
          <p role="status" className="rounded-xl bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
            {syncMessage}
          </p>
        )}

        <div className="space-y-2 pt-1">
          {packs.length === 0 ? (
            <p className="text-xs text-slate-500">
              No chapter packs downloaded yet. Tap &ldquo;Download Packs&rdquo; when online.
            </p>
          ) : (
            packs.map((record) => (
              <div
                key={record.meta.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {record.meta.title}
                  </p>
                  <p className="text-[11px] uppercase text-slate-500">
                    {record.meta.subject} • v{record.meta.version}
                  </p>
                </div>
                <PackageCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
