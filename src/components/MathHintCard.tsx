import { useState } from 'react';
import { CheckCircle2, Eye, Lightbulb } from 'lucide-react';
import { KatexText } from './KatexBlock';
import type { QuestionItem } from '../types/content';

interface MathHintCardProps {
  question: QuestionItem;
  onSolved: (hintsUsed: number) => void;
}

/** Displays a math problem with KaTeX rendering and sequential step-by-step hint unlocks. */
export function MathHintCard({ question, onSolved }: MathHintCardProps) {
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const totalHints = question.hints.length;
  const visibleHints = question.hints.slice(0, unlockedCount);
  const hasMoreHints = unlockedCount < totalHints;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase text-amber-800">
          Math Problem
        </span>
        <span className="text-xs font-medium text-slate-500">
          Hints: {String(unlockedCount)}/{String(totalHints)}
        </span>
      </div>

      <div className="text-base font-semibold leading-relaxed text-slate-900">
        <KatexText text={question.prompt} />
      </div>

      {visibleHints.length > 0 && (
        <ol className="space-y-2">
          {visibleHints.map((hint, idx) => (
            <li
              key={`${question.id}-hint-${String(idx)}`}
              className="rounded-xl border border-amber-100 bg-amber-50/70 px-3 py-2 text-xs text-slate-800"
            >
              <span className="font-semibold text-amber-900">Step {String(idx + 1)}: </span>
              <KatexText text={hint} />
            </li>
          ))}
        </ol>
      )}

      {showAnswer && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-900"
        >
          Answer: <KatexText text={question.answer} />
        </div>
      )}

      <div className="flex flex-col gap-2 pt-1">
        {hasMoreHints && (
          <button
            type="button"
            onClick={() => {
              setUnlockedCount((prev) => prev + 1);
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 text-xs font-semibold text-amber-900 active:scale-[0.98]"
          >
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            Unlock Hint {String(unlockedCount + 1)} of {String(totalHints)}
          </button>
        )}

        {!showAnswer && (
          <button
            type="button"
            onClick={() => {
              setShowAnswer(true);
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 active:scale-[0.98]"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Reveal Final Answer
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            onSolved(unlockedCount);
          }}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white active:scale-[0.98]"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Mark Solved &amp; Next
        </button>
      </div>
    </div>
  );
}
