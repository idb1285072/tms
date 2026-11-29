import { useState, type FormEvent } from 'react';
import { Lock, Smartphone } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { AppError } from '../types/auth';

type AuthMode = 'signin' | 'signup';

export function AuthPage() {
  const { signIn, signUp, deviceId } = useAuth();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(fullName, email, password);
      }
    } catch (err: unknown) {
      if (err instanceof AppError || err instanceof Error) {
        setFormError(err.message);
      } else {
        setFormError('Authentication failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-sm space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">
              {mode === 'signin' ? 'Student Sign In' : 'Create Student Account'}
            </h1>
            <p className="text-xs text-slate-500">Device-locked offline study access</p>
          </div>
        </div>

        <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setFormError(null);
            }}
            className={`min-h-[40px] rounded-lg text-xs font-semibold ${
              mode === 'signin' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setFormError(null);
            }}
            className={`min-h-[40px] rounded-lg text-xs font-semibold ${
              mode === 'signup' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form
          onSubmit={(e) => {
            void handleSubmit(e);
          }}
          className="space-y-3"
        >
          {mode === 'signup' && (
            <div>
              <label htmlFor="full-name" className="block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                }}
                placeholder="e.g. Tanvir Ahmed"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              placeholder="student@example.com"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
              }}
              placeholder="Minimum 8 characters"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {deviceId && (
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
              <Smartphone className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="truncate font-mono">Device: {deviceId}</span>
            </div>
          )}

          {formError && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] w-full rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white active:scale-[0.98] disabled:opacity-60"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'signin'
                ? 'Sign In'
                : 'Request Teacher Approval'}
          </button>
        </form>
      </div>
    </section>
  );
}
