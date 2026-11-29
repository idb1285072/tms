import { preparePythonSource } from './pythonPreprocessor';

export interface PythonOutputLine {
  stream: 'stdout' | 'stderr';
  text: string;
}

export type InputPromptHandler = (promptText: string) => Promise<string>;

interface MicroPythonInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  registerJsModule: (name: string, mod: Record<string, unknown>) => void;
}

let cachedInstance: MicroPythonInstance | null = null;
let activeStdout: (line: string) => void = () => undefined;
let activeStderr: (line: string) => void = () => undefined;
let activeInputHandler: InputPromptHandler = () => Promise.resolve('');

async function getMicroPython(): Promise<MicroPythonInstance> {
  if (cachedInstance) {
    return cachedInstance;
  }

  const mod = await import('@micropython/micropython-webassembly-pyscript');

  const instance = await mod.loadMicroPython({
    url: '/wasm/micropython.wasm',
    linebuffer: true,
    stdout: (line: string) => {
      activeStdout(line);
    },
    stderr: (line: string) => {
      activeStderr(line);
    },
  });

  instance.registerJsModule('mc_bridge', {
    ask_input: (promptText: string) => activeInputHandler(promptText),
  });

  cachedInstance = instance;
  return instance;
}

export interface RunPythonOptions {
  code: string;
  onOutput: (entry: PythonOutputLine) => void;
  onRequestInput: InputPromptHandler;
}

/** Lazy-loads MicroPython WASM (cached after first run) and executes Python code offline. */
export async function runPythonCode({
  code,
  onOutput,
  onRequestInput,
}: RunPythonOptions): Promise<void> {
  activeStdout = (text: string) => {
    onOutput({ stream: 'stdout', text });
  };
  activeStderr = (text: string) => {
    onOutput({ stream: 'stderr', text });
  };
  activeInputHandler = onRequestInput;

  const mp = await getMicroPython();
  const prepared = preparePythonSource(code);
  const hasAsyncWrapper = prepared.startsWith('async def __mc_main__():');

  if (!hasAsyncWrapper) {
    await mp.runPythonAsync(prepared);
    return;
  }

  const runnerScript = `
import sys
import mc_bridge
class _McInputCancelled(BaseException):
    pass

async def __mc_input__(prompt=""):
    if prompt:
        print(prompt, end="")
    try:
        val = await mc_bridge.ask_input(str(prompt))
    except Exception:
        raise _McInputCancelled()
    print(val)
    return val

${prepared}
try:
    await __mc_main__()
except _McInputCancelled:
    print("\\n[Input cancelled]", file=sys.stderr)
`;
  await mp.runPythonAsync(runnerScript);
}
