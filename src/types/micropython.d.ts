declare module '@micropython/micropython-webassembly-pyscript' {
  export interface MicroPythonInstance {
    runPythonAsync: (code: string) => Promise<unknown>;
    registerJsModule: (name: string, mod: Record<string, unknown>) => void;
  }

  export interface LoadMicroPythonOptions {
    url?: string;
    stdout?: (line: string) => void;
    stderr?: (line: string) => void;
    linebuffer?: boolean;
  }

  export function loadMicroPython(options: LoadMicroPythonOptions): Promise<MicroPythonInstance>;
}
