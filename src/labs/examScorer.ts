import type { QuestionItem } from '../types/content';

export interface ExamScoreResult {
  correctCount: number;
  totalCount: number;
  percentage: number;
}

/** Computes MCQ exam score deterministically for offline grading and sync_queue payloads. */
export function scoreMcqExam(
  questions: QuestionItem[],
  answersByQuestionId: Record<string, string>
): ExamScoreResult {
  const totalCount = questions.length;
  if (totalCount === 0) {
    return { correctCount: 0, totalCount: 0, percentage: 0 };
  }

  let correctCount = 0;
  for (const q of questions) {
    if (answersByQuestionId[q.id] === q.answer) {
      correctCount += 1;
    }
  }

  return {
    correctCount,
    totalCount,
    percentage: Math.round((correctCount / totalCount) * 100),
  };
}
