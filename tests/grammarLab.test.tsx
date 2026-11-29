import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GrammarDrillCard } from '../src/components/GrammarDrillCard';
import { checkGrammarAnswer } from '../src/labs/grammarEvaluator';

describe('grammarEvaluator', () => {
  it('normalizes whitespace, case, and trailing periods', () => {
    expect(checkGrammarAnswer('  GOES ', 'goes')).toBe(true);
    expect(
      checkGrammarAnswer(
        'The student was praised by the teacher.',
        'The student was praised by the teacher'
      )
    ).toBe(true);
    expect(checkGrammarAnswer('went', 'goes')).toBe(false);
  });
});

describe('GrammarDrillCard', () => {
  it('evaluates fill-in-the-blank drill and invokes onComplete', () => {
    const onComplete = vi.fn();
    render(
      <GrammarDrillCard
        question={{
          id: 'g1',
          type: 'fill',
          prompt: 'She ___ to school.',
          answer: 'goes',
          hints: ['Add -es for 3rd person singular.'],
          tags: ['tense'],
        }}
        onComplete={onComplete}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Show Rule/i }));
    expect(screen.getByText(/Add -es/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Your answer/i), { target: { value: 'goes' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    expect(screen.getByRole('status')).toHaveTextContent('Correct!');

    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));
    expect(onComplete).toHaveBeenCalledWith(true);
  });
});
