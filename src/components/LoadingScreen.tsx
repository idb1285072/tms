import { Loader2 } from 'lucide-react';

interface LoadingScreenProps {
  label?: string;
}

/** Lightweight loading placeholder for lazy-loaded routes and lab engines. */
export function LoadingScreen({ label = 'Loading...' }: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[240px] flex-col items-center justify-center gap-3 p-6 text-slate-500"
    >
      <Loader2 className="h-6 w-6 animate-spin text-indigo-600" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
