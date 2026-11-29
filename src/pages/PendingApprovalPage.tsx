import { Clock, RefreshCw, ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function PendingApprovalPage() {
  const { status, deviceId, errorMessage, refreshStatus, signOut } = useAuth();

  const isAlertState =
    status === 'suspended' || status === 'device_mismatch' || status === 'expired';

  const title =
    status === 'device_mismatch'
      ? 'Device Lock Mismatch'
      : status === 'suspended'
        ? 'Account Suspended'
        : status === 'expired'
          ? 'Offline Access Expired'
          : 'Waiting for Teacher Approval';

  const description =
    errorMessage ??
    'Your account is pending approval. Ask your teacher to approve your device in the Teacher Dashboard.';

  return (
    <section className="mx-auto max-w-sm">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-4">
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-xl ${
            isAlertState ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
          }`}
        >
          {isAlertState ? (
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Clock className="h-6 w-6" aria-hidden="true" />
          )}
        </div>

        <div className="space-y-1">
          <h1 className="text-base font-bold text-slate-900">{title}</h1>
          <p className="text-sm text-slate-600">{description}</p>
        </div>

        {deviceId && (
          <p className="rounded-xl bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-600 truncate">
            Device ID: {deviceId}
          </p>
        )}

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              void refreshStatus();
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white active:scale-[0.98]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Check Approval Status
          </button>
          <button
            type="button"
            onClick={() => {
              void signOut();
            }}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 active:scale-[0.98]"
          >
            Sign Out
          </button>
        </div>
      </div>
    </section>
  );
}
