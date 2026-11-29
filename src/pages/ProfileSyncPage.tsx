import { LogOut, RefreshCw, ShieldCheck, Smartphone } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { AuthPage } from './AuthPage';

export function ProfileSyncPage() {
  const { status, profile, offlinePayload, deviceId, refreshStatus, signOut } = useAuth();

  if (status === 'unauthenticated') {
    return <AuthPage />;
  }

  const displayName = profile?.full_name ?? offlinePayload?.full_name ?? 'Student';
  const expiryDate = offlinePayload
    ? new Date(offlinePayload.exp * 1000).toLocaleDateString()
    : 'Not issued';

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
            Sync Now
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
    </section>
  );
}
