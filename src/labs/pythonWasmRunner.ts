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

interface MicroPythonModule {
  loadMicroPython: (options: {
    url?: string;
    stdout?: (line: string) => void;
    stderr?: (line: string) => void;
    linebuffer?: boolean;
  }) => Promise<MicroPythonInstance>;
}

let cachedInstance: MicroPythonInstance | null = null;
let activeStdout: (line: string) => void = () => undefined;
let activeStderr: (line: string) => void = () => undefined;
let activeInputHandler: InputPromptHandler = () => Promise.resolve('');

async function getMicroPython(): Promise<MicroPythonInstance> {
  if (cachedInstance) {
    return cachedInstance;
  }

  const modUrl = '/wasm/micropython.mjs';
  const mod = (await import(/* @vite-ignore */ modUrl)) as MicroPythonModule;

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
import mc_bridge
async def __mc_input__(prompt=""):
    if prompt:
        print(prompt, end="")
    val = await mc_bridge.ask_input(str(prompt))
    print(val)
    return val

${prepared}
await __mc_main__()
`;
  await mp.runPythonAsync(runnerScript);
}
