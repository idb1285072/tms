import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';

describe('App scaffold', () => {
  it('renders Master Cottage heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Master Cottage/i })).toBeInTheDocument();
  });
});
