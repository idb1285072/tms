import { z } from 'zod';

export const SandboxConsoleMessageSchema = z.object({
  source: z.literal('mc-html-sandbox'),
  channelId: z.string().min(1),
  level: z.enum(['log', 'warn', 'error']),
  message: z.string(),
});

export type SandboxConsoleMessage = z.infer<typeof SandboxConsoleMessageSchema>;

/** Creates a per-run channel ID to reject unrelated postMessage events. */
export function createSandboxChannelId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Wraps student HTML/CSS/JS inside a self-contained srcdoc document with an inline
 * console & runtime error interceptor. Designed for <iframe sandbox="allow-scripts">.
 */
export function buildSandboxedSrcdoc(userHtml: string, channelId: string): string {
  const safeChannel = JSON.stringify(channelId);
  const interceptor = `<script>
(function(){
  var CH = ${safeChannel};
  function send(level, args) {
    try {
      var text = Array.prototype.slice.call(args).map(function(a) {
        if (typeof a === 'object' && a !== null) {
          try { return JSON.stringify(a); } catch(e) { return String(a); }
        }
        return String(a);
      }).join(' ');
      window.parent.postMessage({ source: 'mc-html-sandbox', channelId: CH, level: level, message: text }, '*');
    } catch(e) {}
  }
  ['log', 'warn', 'error'].forEach(function(lvl) {
    var orig = console[lvl];
    console[lvl] = function() {
      send(lvl, arguments);
      if (orig) orig.apply(console, arguments);
    };
  });
  window.addEventListener('error', function(ev) {
    send('error', [ev.message || 'Runtime error']);
  });
})();
</script>`;

  if (/<head[^>]*>/i.test(userHtml)) {
    return userHtml.replace(/<head([^>]*)>/i, `<head$1>${interceptor}`);
  }
  return `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:sans-serif;padding:12px;margin:0;color:#0f172a;}table{border-collapse:collapse;}th,td{border:1px solid #cbd5e1;padding:6px 10px;}</style>${interceptor}</head><body>${userHtml}</body></html>`;
}

/** Validates an incoming window message event against the active iframe and channelId. */
export function parseSandboxConsoleMessage(
  data: unknown,
  expectedChannelId: string
): SandboxConsoleMessage | null {
  const parsed = SandboxConsoleMessageSchema.safeParse(data);
  if (!parsed.success) {
    return null;
  }
  if (parsed.data.channelId !== expectedChannelId) {
    return null;
  }
  return parsed.data;
}
