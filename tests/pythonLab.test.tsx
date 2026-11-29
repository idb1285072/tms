import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PythonInputModal } from '../src/components/PythonInputModal';
import { preparePythonSource } from '../src/labs/pythonPreprocessor';

describe('preparePythonSource', () => {
  it('leaves pure non-input Python code unchanged', () => {
    const src = 'for i in range(3):\n    print(i)';
    expect(preparePythonSource(src)).toBe(src);
  });

  it('wraps input() loops into async __mc_main__ with await __mc_input__', () => {
    const src = 'n = int(input("N: "))\nfor i in range(n):\n    x = input("Item: ")';
    const prepared = preparePythonSource(src);
    expect(prepared).toContain('async def __mc_main__():');
    expect(prepared).toContain('await __mc_input__("N: ")');
    expect(prepared).toContain('await __mc_input__("Item: ")');
  });
});

describe('PythonInputModal', () => {
  it('renders prompt text and submits value without window.prompt', () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    render(
      <PythonInputModal
        promptText="Enter number 1:"
        onSubmit={onSubmit}
        onCancel={onCancel}
      />
    );

    expect(screen.getByText('Enter number 1:')).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText('Type input value...'), {
      target: { value: '42' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSubmit).toHaveBeenCalledWith('42');
  });
});
