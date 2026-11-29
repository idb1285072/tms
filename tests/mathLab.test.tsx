import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { KatexText } from '../src/components/KatexBlock';
import { MathHintCard } from '../src/components/MathHintCard';

describe('KatexText', () => {
  it('renders inline LaTeX using KaTeX without throwing', () => {
    const { container } = render(<KatexText text="Solve $x^2 - 4 = 0$." />);
    expect(container.querySelector('.katex')).toBeInTheDocument();
  });
});

describe('MathHintCard', () => {
  it('unlocks hints sequentially one step at a time and tracks hintsUsed', () => {
    const onSolved = vi.fn();
    render(
      <MathHintCard
        question={{
          id: 'm1',
          type: 'math',
          prompt: 'Solve $x^2 - 5x + 6 = 0$',
          answer: '$x = 2, 3$',
          hints: ['Factor into $(x-2)(x-3)=0$', 'Set each factor to $0$'],
          tags: ['algebra'],
        }}
        onSolved={onSolved}
      />
    );

    expect(screen.getByText('Hints: 0/2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Unlock Hint 1 of 2/i }));
    expect(screen.getByText('Hints: 1/2')).toBeInTheDocument();
    expect(screen.getByText(/Step 1:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reveal Final Answer/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Answer:/i);

    fireEvent.click(screen.getByRole('button', { name: /Mark Solved/i }));
    expect(onSolved).toHaveBeenCalledWith(1);
  });
});
