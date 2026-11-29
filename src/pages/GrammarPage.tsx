import { useEffect, useState } from 'react';
import { Award, RotateCcw } from 'lucide-react';
import { GrammarDrillCard } from '../components/GrammarDrillCard';
import { useAuth } from '../hooks/useAuth';
import { getStorageAdapter } from '../storage/storageAdapter';
import { enqueueOfflineAttempt } from '../sync/syncQueueService';
import type { ContentPack } from '../types/content';

const BUILTIN_GRAMMAR_PACK: ContentPack = {
  id: 'grammar-hsc-starter',
  subject: 'grammar',
  chapter: 1,
  title: 'HSC Grammar Starter Drills',
  version: '1.0.0',
  questions: [
    {
      id: 'gram-s1',
      type: 'fill',
      prompt: 'She ___ (go) to college every morning.',
      answer: 'goes',
      hints: ['Third-person singular present simple takes -s or -es.'],
      tags: ['tense'],
    },
    {
      id: 'gram-s2',
      type: 'transform',
      prompt: 'Transform to Passive: "The teacher praised the student."',
      answer: 'The student was praised by the teacher',
      hints: ['Past simple passive uses: was/were + past participle.'],
      tags: ['voice'],
    },
    {
      id: 'gram-s3',
      type: 'fill',
      prompt: 'He has been studying here ___ 2022.',
      answer: 'since',
      hints: ['Use "since" for a point in time and "for" for a duration.'],
      tags: ['preposition'],
    },
  ],
};

export function GrammarPage() {
  const { offlinePayload, deviceId } = useAuth();
  const [packs, setPacks] = useState<ContentPack[]>([BUILTIN_GRAMMAR_PACK]);
  const [selectedPackId, setSelectedPackId] = useState<string>(BUILTIN_GRAMMAR_PACK.id);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const loadPacks = async (): Promise<void> => {
      try {
        const stored = await getStorageAdapter().getAllPacks();
        const grammarPacks = stored
          .filter((r) => r.pack.subject === 'grammar')
          .map((r) => r.pack);
        if (grammarPacks.length > 0) {
          setPacks(grammarPacks);
          const first = grammarPacks[0];
          if (first) setSelectedPackId(first.id);
        }
      } catch {
        // Fallback to built-in starter pack
      }
    };
    void loadPacks();
  }, []);

  const activePack = packs.find((p) => p.id === selectedPackId) ?? BUILTIN_GRAMMAR_PACK;
  const total = activePack.questions.length;
  const currentQuestion = activePack.questions[index];

  const handleRestart = (nextPackId?: string): void => {
    if (nextPackId) setSelectedPackId(nextPackId);
    setIndex(0);
    setScore(0);
    setFinished(false);
  };

  const handleDrillComplete = (correct: boolean): void => {
    const nextScore = correct ? score + 1 : score;
    setScore(nextScore);

    if (index + 1 >= total) {
      setFinished(true);
      if (offlinePayload && deviceId) {
        void enqueueOfflineAttempt({
          userId: offlinePayload.sub,
          deviceId,
          packId: activePack.id,
          eventType: 'drill_complete',
          payload: { score: nextScore, total },
        });
      }
      return;
    }

    setIndex((prev) => prev + 1);
  };

  const progressPct = total > 0 ? Math.round(((finished ? total : index) / total) * 100) : 0;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-slate-900">English Grammar</h1>
        <select
          aria-label="Grammar pack"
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

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-medium text-slate-500">
          <span>
            Drill {String(Math.min(index + 1, total))} of {String(total)}
          </span>
          <span>{String(progressPct)}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
            style={{ width: `${String(progressPct)}%` }}
          />
        </div>
      </div>

      {finished || !currentQuestion ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Award className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Drill Complete!</h2>
            <p className="mt-1 text-sm text-slate-600">
              You scored <strong>{String(score)}</strong> out of <strong>{String(total)}</strong>.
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
        <GrammarDrillCard
          key={currentQuestion.id}
          question={currentQuestion}
          onComplete={handleDrillComplete}
        />
      )}
    </section>
  );
}
