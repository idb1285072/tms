import { BookOpen } from 'lucide-react';

export function App() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center p-6 bg-slate-50 text-slate-900">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xs text-center space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <BookOpen className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">Master Cottage</h1>
        <p className="text-sm text-slate-600">
          Offline-first HSC ICT, English Grammar &amp; Math Study Lab.
        </p>
      </div>
    </main>
  );
}
