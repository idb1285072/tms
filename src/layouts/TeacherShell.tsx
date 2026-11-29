import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { GraduationCap, LayoutDashboard, Users } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LoadingScreen } from '../components/LoadingScreen';
import { OfflineStatusPill } from '../components/OfflineStatusPill';

/** Desktop-friendly dashboard shell for Teacher/Admin approval and batch management. */
export function TeacherShell() {
  return (
    <div className="flex min-h-dvh bg-slate-50 text-slate-900">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
        <div className="flex items-center gap-2.5 px-2 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">Master Cottage</p>
            <p className="text-xs text-slate-500">Teacher Console</p>
          </div>
        </div>

        <nav aria-label="Teacher navigation" className="mt-6 space-y-1">
          <NavLink
            to="/teacher"
            end
            className={({ isActive }) =>
              [
                'flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-sm font-medium',
                isActive ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-100',
              ].join(' ')
            }
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Approvals &amp; Batches
          </NavLink>
          <NavLink
            to="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            Student Preview
          </NavLink>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
          <h1 className="text-base font-bold text-slate-900">Teacher Dashboard</h1>
          <OfflineStatusPill />
        </header>

        <main className="flex-1 p-6">
          <ErrorBoundary fallbackTitle="Dashboard error">
            <Suspense fallback={<LoadingScreen label="Loading dashboard..." />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
