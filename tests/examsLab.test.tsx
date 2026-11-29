import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ExamTimer } from '../src/components/ExamTimer';
import { scoreMcqExam } from '../src/labs/examScorer';
import type { QuestionItem } from '../src/types/content';

describe('scoreMcqExam', () => {
  it('computes correct count and percentage for MCQ answers', () => {
    const questions: QuestionItem[] = [
      { id: 'q1', type: 'mcq', prompt: 'Q1', options: ['A', 'B'], answer: 'A', hints: [], tags: [] },
      { id: 'q2', type: 'mcq', prompt: 'Q2', options: ['C', 'D'], answer: 'D', hints: [], tags: [] },
    ];

    expect(scoreMcqExam(questions, { q1: 'A', q2: 'C' })).toEqual({
      correctCount: 1,
      totalCount: 2,
      percentage: 50,
    });
  });
});

describe('ExamTimer', () => {
  it('counts down and fires onExpire at 0', () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();
    render(<ExamTimer durationSeconds={2} active onExpire={onExpire} />);

    expect(screen.getByRole('timer')).toHaveTextContent('00:02');
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onExpire).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
