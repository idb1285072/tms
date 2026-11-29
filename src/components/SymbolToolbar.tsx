const CODING_SYMBOLS = [
  { label: '<', value: '<' },
  { label: '>', value: '>' },
  { label: '/', value: '/' },
  { label: '=', value: '=' },
  { label: '"', value: '"' },
  { label: "'", value: "'" },
  { label: ':', value: ':' },
  { label: ';', value: ';' },
  { label: '(', value: '(' },
  { label: ')', value: ')' },
  { label: '{', value: '{' },
  { label: '}', value: '}' },
  { label: '[', value: '[' },
  { label: ']', value: ']' },
  { label: 'Tab', value: '  ' },
] as const;

interface SymbolToolbarProps {
  onInsert: (value: string) => void;
}

/** Sticky above-keyboard symbol bar optimized for 360px budget Android coding ergonomics. */
export function SymbolToolbar({ onInsert }: SymbolToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Coding symbols"
      className="sticky bottom-0 z-20 flex items-center gap-1.5 overflow-x-auto border-t border-slate-200 bg-white px-2 py-1.5"
    >
      {CODING_SYMBOLS.map((sym) => (
        <button
          key={sym.label}
          type="button"
          onClick={() => {
            onInsert(sym.value);
          }}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 font-mono text-sm font-semibold text-slate-800 active:scale-[0.96] active:bg-indigo-50 active:text-indigo-700"
        >
          {sym.label}
        </button>
      ))}
    </div>
  );
}
