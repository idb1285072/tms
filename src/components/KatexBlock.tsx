import { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface KatexExpressionProps {
  tex: string;
  displayMode?: boolean;
}

/** Renders a single LaTeX expression using locally bundled KaTeX with trust: false. */
function KatexExpression({ tex, displayMode = false }: KatexExpressionProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    katex.render(tex, el, {
      displayMode,
      throwOnError: false,
      trust: false,
      strict: 'warn',
    });
  }, [tex, displayMode]);

  return <span ref={containerRef} className={displayMode ? 'block my-2 overflow-x-auto' : 'inline'} />;
}

interface Segment {
  kind: 'text' | 'math';
  value: string;
}

function parseMathSegments(input: string): Segment[] {
  const parts = input.split(/(\$[^$]+\$)/g);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => {
      if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
        return { kind: 'math', value: part.slice(1, -1) };
      }
      return { kind: 'text', value: part };
    });
}

/** Renders mixed prose and inline $...$ KaTeX expressions 100% offline. */
export function KatexText({ text }: { text: string }) {
  const segments = parseMathSegments(text);
  return (
    <span>
      {segments.map((seg, idx) =>
        seg.kind === 'math' ? (
          <KatexExpression key={`${String(idx)}-${seg.value}`} tex={seg.value} />
        ) : (
          <span key={`${String(idx)}-${seg.value}`}>{seg.value}</span>
        )
      )}
    </span>
  );
}
