import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { BookOpen, Calculator, ClipboardCheck, Code2, Home, UserCheck } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LoadingScreen } from '../components/LoadingScreen';
import { OfflineStatusPill } from '../components/OfflineStatusPill';

const STUDENT_TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/ict', label: 'ICT Lab', icon: Code2, end: false },
  { to: '/grammar', label: 'Grammar', icon: BookOpen, end: false },
  { to: '/math', label: 'Math', icon: Calculator, end: false },
  { to: '/exams', label: 'Exams', icon: ClipboardCheck, end: false },
  { to: '/profile', label: 'Profile', icon: UserCheck, end: false },
] as const;

/** Mobile-first 360x800px student shell with sticky header and 6-tab bottom navigation. */
export function AppShell() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
        <span className="text-base font-bold tracking-tight text-slate-900">Master Cottage</span>
        <OfflineStatusPill />
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4 pb-24">
        <ErrorBoundary>
          <Suspense fallback={<LoadingScreen label="Loading module..." />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      <nav
        aria-label="Student navigation"
        className="safe-bottom fixed inset-x-0 bottom-0 z-30 mx-auto grid w-full max-w-md grid-cols-6 border-t border-slate-200 bg-white"
      >
        {STUDENT_TABS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium transition-transform active:scale-[0.96]',
                isActive ? 'text-indigo-600 font-semibold' : 'text-slate-500 hover:text-slate-800',
              ].join(' ')
            }
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
