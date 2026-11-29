import { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { ExamTimer } from '../components/ExamTimer';
import { useAuth } from '../hooks/useAuth';
import { scoreMcqExam, type ExamScoreResult } from '../labs/examScorer';
import { getStorageAdapter } from '../storage/storageAdapter';
import { enqueueOfflineAttempt, flushSyncQueue } from '../sync/syncQueueService';
import type { ContentPack } from '../types/content';

const BUILTIN_EXAM_PACK: ContentPack = {
  id: 'exam-hsc-model-01',
  subject: 'exam',
  chapter: 1,
  title: 'HSC Model Test 01 (ICT & Grammar)',
  version: '1.0.0',
  questions: [
    {
      id: 'ex-q1',
      type: 'mcq',
      prompt: 'Which HTML tag merges two or more columns in a table cell?',
      options: ['rowspan', 'colspan', 'cellpadding', 'merge'],
      answer: 'colspan',
      hints: [],
      tags: ['ict', 'html'],
    },
    {
      id: 'ex-q2',
      type: 'mcq',
      prompt: 'What is the output of Python: print(2 ** 3)?',
      options: ['6', '8', '9', '5'],
      answer: '8',
      hints: [],
      tags: ['ict', 'python'],
    },
    {
      id: 'ex-q3',
      type: 'mcq',
      prompt: 'Choose the correct form: "Neither he nor his friends ___ present."',
      options: ['was', 'is', 'were', 'has'],
      answer: 'were',
      hints: [],
      tags: ['grammar'],
    },
  ],
};

const EXAM_DURATION_SECONDS = 180;

export function ExamsPage() {
  const { offlinePayload, deviceId } = useAuth();
  const [packs, setPacks] = useState<ContentPack[]>([BUILTIN_EXAM_PACK]);
  const [selectedPackId, setSelectedPackId] = useState<string>(BUILTIN_EXAM_PACK.id);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ExamScoreResult | null>(null);
  const [syncNote, setSyncNote] = useState<string | null>(null);

  useEffect(() => {
    const loadExamPacks = async (): Promise<void> => {
      try {
        const stored = await getStorageAdapter().getAllPacks();
        const examPacks = stored.filter((r) => r.pack.subject === 'exam').map((r) => r.pack);
        if (examPacks.length > 0) {
          setPacks(examPacks);
          const first = examPacks[0];
          if (first) setSelectedPackId(first.id);
        }
      } catch {
        // Fallback to built-in exam pack
      }
    };
    void loadExamPacks();
  }, []);

  const activePack = packs.find((p) => p.id === selectedPackId) ?? BUILTIN_EXAM_PACK;

  const submitExam = useCallback(async (): Promise<void> => {
    if (result) return;
    const scored = scoreMcqExam(activePack.questions, answers);
    setResult(scored);

    if (!offlinePayload || !deviceId) {
      setSyncNote('Scored locally. Sign in to sync progress.');
      return;
    }

    await enqueueOfflineAttempt({
      userId: offlinePayload.sub,
      deviceId,
      packId: activePack.id,
      eventType: 'exam_attempt',
      payload: {
        correctCount: scored.correctCount,
        totalCount: scored.totalCount,
        percentage: scored.percentage,
      },
    });

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        await flushSyncQueue();
        setSyncNote('Synced to Supabase.');
        return;
      } catch {
        // Retain in local sync_queue on transient failure
      }
    }

    setSyncNote('Saved to offline sync_queue (will upload when online).');
  }, [activePack.id, activePack.questions, answers, deviceId, offlinePayload, result]);

  const handleRestart = (nextPackId?: string): void => {
    if (nextPackId) setSelectedPackId(nextPackId);
    setAnswers({});
    setResult(null);
    setSyncNote(null);
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-slate-900">Offline Exams</h1>
        <ExamTimer
          durationSeconds={EXAM_DURATION_SECONDS}
          active={result === null}
          onExpire={() => {
            void submitExam();
          }}
        />
      </div>

      <select
        aria-label="Exam pack"
        value={activePack.id}
        onChange={(e) => {
          handleRestart(e.target.value);
        }}
        className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
      >
        {packs.map((p) => (
          <option key={p.id} value={p.id}>
            {p.title}
          </option>
        ))}
      </select>

      {result ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Award className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Score: {String(result.correctCount)} / {String(result.totalCount)} (
                {String(result.percentage)}%)
              </h2>
              {syncNote && <p className="mt-1 text-xs text-slate-600">{syncNote}</p>}
            </div>
            <button
              type="button"
              onClick={() => {
                handleRestart();
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Retake Exam
            </button>
          </div>

          <div className="space-y-2.5">
            {activePack.questions.map((q, idx) => {
              const chosen = answers[q.id];
              const correct = chosen === q.answer;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 text-xs space-y-1.5"
                >
                  <p className="font-semibold text-slate-900">
                    {String(idx + 1)}. {q.prompt}
                  </p>
                  <p
                    className={`flex items-center gap-1.5 font-medium ${
                      correct ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {correct ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    Your answer: {chosen ?? 'Skipped'} • Correct: {q.answer}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {activePack.questions.map((q, idx) => (
            <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
              <p className="text-sm font-semibold text-slate-900">
                {String(idx + 1)}. {q.prompt}
              </p>
              <div className="space-y-1.5">
                {(q.options ?? []).map((opt) => {
                  const selected = answers[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, [q.id]: opt }));
                      }}
                      className={`flex min-h-[44px] w-full items-center rounded-xl border px-3 text-left text-xs font-medium active:scale-[0.99] ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800 font-semibold'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() => {
              void submitExam();
            }}
            className="min-h-[44px] w-full rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white active:scale-[0.98]"
          >
            Submit Exam
          </button>
        </div>
      )}
    </section>
  );
}
