import { useState, type FormEvent } from 'react';
import { Terminal } from 'lucide-react';

interface PythonInputModalProps {
  promptText: string;
  onSubmit: (value: string) => void;
  onCancel: () => void;
}

/** Non-blocking modal dialog for Python input() calls (replaces window.prompt on Android WebView). */
export function PythonInputModal({ promptText, onSubmit, onCancel }: PythonInputModalProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="python-input-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-lg space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 id="python-input-title" className="text-sm font-bold text-slate-900">
              Python input()
            </h2>
            <p className="text-xs text-slate-500">{promptText || 'Enter value:'}</p>
          </div>
        </div>

        <input
          type="text"
          autoFocus
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
          }}
          placeholder="Type input value..."
          className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3 font-mono text-sm focus:border-indigo-500 focus:outline-none"
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-indigo-600 text-xs font-semibold text-white"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
}
