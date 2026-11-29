import { Link } from 'react-router-dom';
import { BookOpen, Calculator, ClipboardCheck, Code2, ArrowRight } from 'lucide-react';

const QUICK_MODULES = [
  {
    to: '/ict',
    title: 'ICT Lab',
    subtitle: 'HTML/CSS/JS sandbox & Python WASM',
    icon: Code2,
    tone: 'bg-indigo-50 text-indigo-600',
  },
  {
    to: '/grammar',
    title: 'English Grammar',
    subtitle: 'Transformation & fill-in-the-blank drills',
    icon: BookOpen,
    tone: 'bg-emerald-50 text-emerald-600',
  },
  {
    to: '/math',
    title: 'Math',
    subtitle: 'Step-by-step KaTeX hints & practice',
    icon: Calculator,
    tone: 'bg-amber-50 text-amber-600',
  },
  {
    to: '/exams',
    title: 'Exams',
    subtitle: 'Timed MCQ tests saved offline',
    icon: ClipboardCheck,
    tone: 'bg-sky-50 text-sky-600',
  },
] as const;

export function HomePage() {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          Offline Study Hub
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
          Ready to practice?
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          All downloaded labs work 100% offline in Airplane Mode.
        </p>
      </div>

      <div className="space-y-2.5">
        {QUICK_MODULES.map(({ to, title, subtitle, icon: Icon, tone }) => (
          <Link
            key={to}
            to={to}
            className="flex min-h-[68px] items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 active:scale-[0.98]"
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
              <p className="truncate text-xs text-slate-500">{subtitle}</p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}
