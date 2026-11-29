import { useEffect, useState } from 'react';
import { Award, RotateCcw } from 'lucide-react';
import { MathHintCard } from '../components/MathHintCard';
import { useAuth } from '../hooks/useAuth';
import { getStorageAdapter } from '../storage/storageAdapter';
import { enqueueOfflineAttempt } from '../sync/syncQueueService';
import type { ContentPack } from '../types/content';

const BUILTIN_MATH_PACK: ContentPack = {
  id: 'math-hsc-starter',
  subject: 'math',
  chapter: 1,
  title: 'HSC Math: Algebra & Trig',
  version: '1.0.0',
  questions: [
    {
      id: 'math-s1',
      type: 'math',
      prompt: 'Solve for $x$: $x^2 - 5x + 6 = 0$',
      answer: '$x = 2, 3$',
      hints: [
        'Factor the quadratic into $(x - 2)(x - 3) = 0$.',
        'Set each factor equal to $0$: $x - 2 = 0$ or $x - 3 = 0$.',
      ],
      tags: ['algebra'],
    },
    {
      id: 'math-s2',
      type: 'math',
      prompt: 'Find the derivative of $f(x) = 3x^2 + 4x - 7$ with respect to $x$.',
      answer: '$f\'(x) = 6x + 4$',
      hints: [
        'Apply the power rule $\\frac{d}{dx}(x^n) = nx^{n-1}$ term by term.',
        'The derivative of a constant ($-7$) is $0$.',
      ],
      tags: ['calculus'],
    },
  ],
};

export function MathPage() {
  const { offlinePayload, deviceId } = useAuth();
  const [packs, setPacks] = useState<ContentPack[]>([BUILTIN_MATH_PACK]);
  const [selectedPackId, setSelectedPackId] = useState<string>(BUILTIN_MATH_PACK.id);
  const [index, setIndex] = useState(0);
  const [totalHintsUsed, setTotalHintsUsed] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const loadPacks = async (): Promise<void> => {
      try {
        const stored = await getStorageAdapter().getAllPacks();
        const mathPacks = stored.filter((r) => r.pack.subject === 'math').map((r) => r.pack);
        if (mathPacks.length > 0) {
          setPacks(mathPacks);
          const first = mathPacks[0];
          if (first) setSelectedPackId(first.id);
        }
      } catch {
        // Fallback to built-in starter pack
      }
    };
    void loadPacks();
  }, []);

  const activePack = packs.find((p) => p.id === selectedPackId) ?? BUILTIN_MATH_PACK;
  const total = activePack.questions.length;
  const currentQuestion = activePack.questions[index];

  const handleRestart = (nextPackId?: string): void => {
    if (nextPackId) setSelectedPackId(nextPackId);
    setIndex(0);
    setTotalHintsUsed(0);
    setFinished(false);
  };

  const handleSolved = (hintsUsed: number): void => {
    const nextHintsTotal = totalHintsUsed + hintsUsed;
    setTotalHintsUsed(nextHintsTotal);

    if (offlinePayload && deviceId && currentQuestion) {
      void enqueueOfflineAttempt({
        userId: offlinePayload.sub,
        deviceId,
        packId: activePack.id,
        eventType: hintsUsed > 0 ? 'hint_used' : 'lab_complete',
        payload: { questionId: currentQuestion.id, hintsUsed },
      });
    }

    if (index + 1 >= total) {
      setFinished(true);
      return;
    }

    setIndex((prev) => prev + 1);
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-slate-900">Math Practice</h1>
        <select
          aria-label="Math pack"
          value={activePack.id}
          onChange={(e) => {
            handleRestart(e.target.value);
          }}
          className="min-h-[40px] max-w-[180px] rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700"
        >
          {packs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      {finished || !currentQuestion ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Award className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Math Set Complete!</h2>
            <p className="mt-1 text-sm text-slate-600">
              Completed {String(total)} problems using {String(totalHintsUsed)} hint(s).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              handleRestart();
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Practice Again
          </button>
        </div>
      ) : (
        <MathHintCard
          key={currentQuestion.id}
          question={currentQuestion}
          onSolved={handleSolved}
        />
      )}
    </section>
  );
}
