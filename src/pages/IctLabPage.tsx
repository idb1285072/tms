import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Play, Terminal, Trash2 } from 'lucide-react';
import { CodeEditor, type CodeEditorHandle } from '../components/CodeEditor';
import { PythonInputModal } from '../components/PythonInputModal';
import { SymbolToolbar } from '../components/SymbolToolbar';
import {
  buildSandboxedSrcdoc,
  createSandboxChannelId,
  parseSandboxConsoleMessage,
  type SandboxConsoleMessage,
} from '../labs/htmlSandboxRunner';
import { validateHscHtmlTable, type TableValidationResult } from '../labs/htmlTableValidator';
import { runPythonCode, type PythonOutputLine } from '../labs/pythonWasmRunner';
import { getStorageAdapter } from '../storage/storageAdapter';

type LabMode = 'html' | 'python';
type OutputTab = 'preview' | 'console' | 'validator';

interface LabTemplate {
  id: string;
  title: string;
  code: string;
}

const BUILTIN_HTML_TEMPLATES: LabTemplate[] = [
  {
    id: 'hsc-table',
    title: 'HSC ICT: Student Table (colspan)',
    code: `<h3>HSC Result Table</h3>
<table>
  <tr>
    <th>Roll</th>
    <th colspan="2">Marks</th>
  </tr>
  <tr>
    <td>101</td>
    <td>ICT: 92</td>
    <td>Math: 88</td>
  </tr>
</table>
<script>
  console.log("Table rendered offline!");
</script>`,
  },
  {
    id: 'offline-img',
    title: 'HSC ICT: Local Image & CSS',
    code: `<div style="display:flex;align-items:center;gap:12px;">
  <img src="/assets/logo.svg" alt="Master Cottage Logo" width="48" height="48" />
  <div>
    <strong>Master Cottage</strong>
    <p style="margin:0;font-size:12px;color:#475569;">100% Offline Asset</p>
  </div>
</div>`,
  },
];

const BUILTIN_PYTHON_TEMPLATES: LabTemplate[] = [
  {
    id: 'py-loop-input',
    title: 'HSC ICT: Sum of N Numbers (input loop)',
    code: `n = int(input("How many numbers? "))
total = 0
for i in range(1, n + 1):
    val = int(input(f"Enter number {i}: "))
    total += val
print("Total =", total)`,
  },
  {
    id: 'py-even-odd',
    title: 'HSC ICT: Even or Odd Checker',
    code: `num = int(input("Enter an integer: "))
if num % 2 == 0:
    print(num, "is Even")
else:
    print(num, "is Odd")`,
  },
  {
    id: 'py-series',
    title: 'HSC ICT: Fibonacci Series',
    code: `a, b = 0, 1
for _ in range(8):
    print(a, end=" ")
    a, b = b, a + b
print()`,
  },
];

interface PendingPrompt {
  promptText: string;
  resolve: (value: string) => void;
  reject: (reason?: unknown) => void;
}

export function IctLabPage() {
  const [mode, setMode] = useState<LabMode>('html');
  const [outputTab, setOutputTab] = useState<OutputTab>('preview');
  const [htmlTemplates, setHtmlTemplates] = useState<LabTemplate[]>(BUILTIN_HTML_TEMPLATES);
  const [selectedHtmlId, setSelectedHtmlId] = useState<string>(
    BUILTIN_HTML_TEMPLATES[0]?.id ?? 'hsc-table'
  );
  const [selectedPyId, setSelectedPyId] = useState<string>(
    BUILTIN_PYTHON_TEMPLATES[0]?.id ?? 'py-loop-input'
  );

  const [htmlCode, setHtmlCode] = useState<string>(BUILTIN_HTML_TEMPLATES[0]?.code ?? '');
  const [pyCode, setPyCode] = useState<string>(BUILTIN_PYTHON_TEMPLATES[0]?.code ?? '');

  const [channelId, setChannelId] = useState<string>(() => createSandboxChannelId());
  const [srcdoc, setSrcdoc] = useState<string>(() =>
    buildSandboxedSrcdoc(BUILTIN_HTML_TEMPLATES[0]?.code ?? '', channelId)
  );
  const [consoleLogs, setConsoleLogs] = useState<SandboxConsoleMessage[]>([]);
  const [validation, setValidation] = useState<TableValidationResult | null>(null);

  const [pyRunning, setPyRunning] = useState(false);
  const [pyOutput, setPyOutput] = useState<PythonOutputLine[]>([]);
  const [pendingPrompt, setPendingPrompt] = useState<PendingPrompt | null>(null);

  const editorRef = useRef<CodeEditorHandle | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    const loadOfflinePacks = async (): Promise<void> => {
      try {
        const stored = await getStorageAdapter().getAllPacks();
        const ictQuestions = stored
          .filter((r) => r.pack.subject === 'ict')
          .flatMap((r) =>
            r.pack.questions
              .filter((q) => q.type === 'code' && q.starterCode)
              .map((q) => ({
                id: `${r.pack.id}:${q.id}`,
                title: `${r.pack.title} — ${q.prompt.slice(0, 32)}`,
                code: q.starterCode ?? '',
              }))
          );
        if (ictQuestions.length > 0) {
          setHtmlTemplates([...BUILTIN_HTML_TEMPLATES, ...ictQuestions]);
        }
      } catch {
        // Keep built-in templates if local storage is unavailable
      }
    };
    void loadOfflinePacks();
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent<unknown>): void => {
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) {
        return;
      }
      const parsed = parseSandboxConsoleMessage(event.data, channelId);
      if (parsed) {
        setConsoleLogs((prev) => [...prev, parsed]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [channelId]);

  const handleRunHtml = (): void => {
    const nextChannel = createSandboxChannelId();
    setChannelId(nextChannel);
    setConsoleLogs([]);
    setSrcdoc(buildSandboxedSrcdoc(htmlCode, nextChannel));
    setOutputTab('preview');
  };

  const handleRunPython = async (): Promise<void> => {
    setPyRunning(true);
    setPyOutput([]);
    try {
      await runPythonCode({
        code: pyCode,
        onOutput: (entry) => {
          setPyOutput((prev) => [...prev, entry]);
        },
        onRequestInput: (promptText) =>
          new Promise<string>((resolve, reject) => {
            setPendingPrompt({ promptText, resolve, reject });
          }),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Python execution failed';
      setPyOutput((prev) => [...prev, { stream: 'stderr', text: msg }]);
    } finally {
      setPyRunning(false);
      setPendingPrompt(null);
    }
  };

  const handleValidateTable = (): void => {
    setValidation(validateHscHtmlTable(htmlCode));
    setOutputTab('validator');
  };

  const handleSelectHtmlTemplate = (id: string): void => {
    setSelectedHtmlId(id);
    const found = htmlTemplates.find((t) => t.id === id);
    if (found) {
      setHtmlCode(found.code);
      const nextChannel = createSandboxChannelId();
      setChannelId(nextChannel);
      setConsoleLogs([]);
      setSrcdoc(buildSandboxedSrcdoc(found.code, nextChannel));
    }
  };

  const handleSelectPythonTemplate = (id: string): void => {
    setSelectedPyId(id);
    const found = BUILTIN_PYTHON_TEMPLATES.find((t) => t.id === id);
    if (found) {
      setPyCode(found.code);
      setPyOutput([]);
    }
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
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

        <div className="flex items-center gap-1.5">
          {mode === 'html' && (
            <button
              type="button"
              onClick={handleValidateTable}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 active:scale-[0.98]"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Check Table
            </button>
          )}
          <button
            type="button"
            disabled={mode === 'python' && pyRunning}
            onClick={() => {
              if (mode === 'html') {
                handleRunHtml();
              } else {
                void handleRunPython();
              }
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white active:scale-[0.98] disabled:opacity-60"
          >
            {mode === 'python' && pyRunning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Run
          </button>
        </div>
      </div>

      {mode === 'html' ? (
        <select
          aria-label="HTML template"
          value={selectedHtmlId}
          onChange={(e) => {
            handleSelectHtmlTemplate(e.target.value);
          }}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
        >
          {htmlTemplates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      ) : (
        <select
          aria-label="Python template"
          value={selectedPyId}
          onChange={(e) => {
            handleSelectPythonTemplate(e.target.value);
          }}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
        >
          {BUILTIN_PYTHON_TEMPLATES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <CodeEditor
          ref={editorRef}
          language={mode}
          value={mode === 'html' ? htmlCode : pyCode}
          onChange={mode === 'html' ? setHtmlCode : setPyCode}
        />
        <SymbolToolbar
          onInsert={(sym) => {
            editorRef.current?.insertAtCursor(sym);
          }}
        />
      </div>

      {mode === 'html' ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex border-b border-slate-200 bg-slate-50 px-2 pt-1.5">
            {(['preview', 'console', 'validator'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setOutputTab(tab);
                }}
                className={`min-h-[36px] rounded-t-lg px-3 text-xs font-semibold capitalize ${
                  outputTab === tab
                    ? 'border border-b-0 border-slate-200 bg-white text-indigo-600'
                    : 'text-slate-500'
                }`}
              >
                {tab === 'console' ? `Console (${String(consoleLogs.length)})` : tab}
              </button>
            ))}
          </div>

          {outputTab === 'preview' && (
            <iframe
              ref={iframeRef}
              title="HTML sandbox preview"
              sandbox="allow-scripts"
              srcDoc={srcdoc}
              className="h-48 w-full bg-white"
            />
          )}

          {outputTab === 'console' && (
            <div className="min-h-[160px] max-h-48 overflow-y-auto bg-slate-950 p-3 font-mono text-xs text-slate-200 space-y-1">
              {consoleLogs.length === 0 ? (
                <p className="flex items-center gap-1.5 text-slate-400">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  No console output yet.
                </p>
              ) : (
                consoleLogs.map((entry, idx) => (
                  <div
                    key={`${String(idx)}-${entry.message}`}
                    className={
                      entry.level === 'error'
                        ? 'text-rose-400'
                        : entry.level === 'warn'
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                    }
                  >
                    [{entry.level}] {entry.message}
                  </div>
                ))
              )}
            </div>
          )}

          {outputTab === 'validator' && (
            <div className="min-h-[160px] p-3 text-xs space-y-2">
              {!validation ? (
                <p className="text-slate-500">Tap &ldquo;Check Table&rdquo; to validate HTML table tags.</p>
              ) : (
                <>
                  <p
                    className={`font-semibold ${
                      validation.valid ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {validation.valid
                      ? 'All HSC HTML table checks passed!'
                      : 'Fix the issues below:'}
                  </p>
                  {validation.issues.map((issue) => (
                    <p key={issue} className="flex items-center gap-1.5 text-rose-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {issue}
                    </p>
                  ))}
                  {validation.passedChecks.map((check) => (
                    <p key={check} className="flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {check}
                    </p>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-slate-100">
          <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              MicroPython WASM Output
            </span>
            <button
              type="button"
              onClick={() => {
                setPyOutput([]);
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-800"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              Clear
            </button>
          </div>
          <div className="min-h-[160px] max-h-52 overflow-y-auto p-3 font-mono text-xs space-y-1">
            {pyOutput.length === 0 ? (
              <p className="text-slate-500">Tap &ldquo;Run&rdquo; to execute Python 100% offline.</p>
            ) : (
              pyOutput.map((line, idx) => (
                <div
                  key={`${String(idx)}-${line.text}`}
                  className={line.stream === 'stderr' ? 'text-rose-400' : 'text-emerald-300'}
                >
                  {line.text}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {pendingPrompt && (
        <PythonInputModal
          promptText={pendingPrompt.promptText}
          onSubmit={(val) => {
            pendingPrompt.resolve(val);
            setPendingPrompt(null);
          }}
          onCancel={() => {
            pendingPrompt.reject(new Error('Input cancelled by student'));
            setPendingPrompt(null);
          }}
        />
      )}
    </section>
  );
}
