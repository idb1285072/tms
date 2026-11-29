import { useState, type FormEvent } from 'react';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { checkGrammarAnswer } from '../labs/grammarEvaluator';
import type { QuestionItem } from '../types/content';

interface GrammarDrillCardProps {
  question: QuestionItem;
  onComplete: (correct: boolean) => void;
}

/** Renders either a fill-in-the-blank or sentence transformation drill with instant feedback. */
export function GrammarDrillCard({ question, onComplete }: GrammarDrillCardProps) {
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const isTransform = question.type === 'transform';

  const handleSubmit = (e: FormEvent): void => {
    e.preventDefault();
    if (submitted) return;
    const correct = checkGrammarAnswer(answer, question.answer);
    setIsCorrect(correct);
    setSubmitted(true);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold uppercase text-emerald-700">
          {isTransform ? 'Sentence Transformation' : 'Fill in the Blank'}
        </span>
        {question.hints.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setShowHint((prev) => !prev);
            }}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-indigo-600"
          >
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {showHint ? 'Hide Rule' : 'Show Rule'}
          </button>
        )}
      </div>

      <p className="text-base font-semibold leading-relaxed text-slate-900">{question.prompt}</p>

      {showHint && question.hints[0] && (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs text-indigo-800">
          {question.hints[0]}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {isTransform ? (
          <textarea
            aria-label="Your transformed sentence"
            rows={2}
            disabled={submitted}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
            }}
            placeholder="Write the transformed sentence..."
            className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        ) : (
          <input
            type="text"
            aria-label="Your answer"
            disabled={submitted}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
            }}
            placeholder="Type the missing word/phrase..."
            className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3 text-sm focus:border-indigo-500 focus:outline-none disabled:bg-slate-50"
          />
        )}

        {!submitted ? (
          <button
            type="submit"
            disabled={!answer.trim()}
            className="min-h-[44px] w-full rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white active:scale-[0.98] disabled:opacity-50"
          >
            Check Answer
          </button>
        ) : (
          <div className="space-y-3">
            <div
              role="status"
              className={`flex items-start gap-2 rounded-xl p-3 text-xs ${
                isCorrect ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <div>
                <p className="font-semibold">{isCorrect ? 'Correct!' : 'Not quite right'}</p>
                {!isCorrect && (
                  <p className="mt-0.5">
                    Expected: <strong>{question.answer}</strong>
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onComplete(isCorrect);
              }}
              className="min-h-[44px] w-full rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white active:scale-[0.98]"
            >
              Continue
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
