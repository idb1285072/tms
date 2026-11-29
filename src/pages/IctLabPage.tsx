import { useState } from 'react';
import { Play } from 'lucide-react';
import { SymbolToolbar } from '../components/SymbolToolbar';

type LabMode = 'html' | 'python';

export function IctLabPage() {
  const [mode, setMode] = useState<LabMode>('html');
  const [code, setCode] = useState<string>('<h1>Hello HSC ICT</h1>');

  const handleInsertSymbol = (sym: string): void => {
    setCode((prev) => `${prev}${sym}`);
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setMode('html');
            }}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold ${
              mode === 'html' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            HTML / CSS / JS
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('python');
            }}
            className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold ${
              mode === 'python' ? 'bg-indigo-600 text-white' : 'text-slate-600'
            }`}
          >
            Python WASM
          </button>
        </div>

        <button
          type="button"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white active:scale-[0.98]"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          Run
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <textarea
          aria-label="Code editor"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
          }}
          rows={7}
          className="w-full resize-none bg-slate-950 p-3 font-mono text-xs text-slate-100 focus:outline-none"
        />
        <SymbolToolbar onInsert={handleInsertSymbol} />
      </div>

      <div className="min-h-[120px] rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-600">
        Output pane ready ({mode.toUpperCase()} sandbox).
      </div>
    </section>
  );
}
