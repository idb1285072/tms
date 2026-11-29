/**
 * Rewrites synchronous `input(...)` calls into `await __mc_input__(...)` inside an async
 * entry coroutine so loops and interactive prompts work with a non-blocking UI modal
 * on Android WebView without SharedArrayBuffer or window.prompt().
 */
export function preparePythonSource(code: string): string {
  const usesInput = /\binput\s*\(/.test(code);
  if (!usesInput) {
    return code;
  }

  const asyncReady = code.replace(/\binput\s*\(/g, 'await __mc_input__(');
  const indented = asyncReady
    .split('\n')
    .map((line) => `    ${line}`)
    .join('\n');

  return `async def __mc_main__():\n${indented}\n`;
}
