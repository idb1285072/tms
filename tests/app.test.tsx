import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { OfflineStatusPill } from '../src/components/OfflineStatusPill';
import { SymbolToolbar } from '../src/components/SymbolToolbar';

describe('Phase 3 UI Shell', () => {
  it('renders Student 6-tab bottom navigation and Home hub', async () => {
    window.history.pushState({}, '', '/');
    render(<App />);

    const nav = screen.getByRole('navigation', { name: /student navigation/i });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Home/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ICT Lab/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Grammar/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Math/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Exams/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Profile/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Ready to practice/i })).toBeInTheDocument();
    });
  });

  it('renders Teacher dashboard shell on /teacher', async () => {
    window.history.pushState({}, '', '/teacher');
    render(<App />);

    expect(screen.getByRole('heading', { name: /Teacher Dashboard/i })).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Pending Student Approvals/i })
      ).toBeInTheDocument();
    });
  });

  it('renders OfflineStatusPill syncing and online states', () => {
    const { rerender } = render(<OfflineStatusPill isSyncing />);
    expect(screen.getByRole('status')).toHaveTextContent('Syncing');

    rerender(<OfflineStatusPill isSyncing={false} />);
    expect(screen.getByRole('status')).toHaveTextContent(/Online|Offline/);
  });

  it('renders all 15 coding symbols in SymbolToolbar and fires onInsert', () => {
    const onInsert = vi.fn();
    render(<SymbolToolbar onInsert={onInsert} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(15);

    fireEvent.click(screen.getByRole('button', { name: '<' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tab' }));
    expect(onInsert).toHaveBeenNthCalledWith(1, '<');
    expect(onInsert).toHaveBeenNthCalledWith(2, '  ');
  });

  it('catches child errors in ErrorBoundary without crashing', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function Boom(): never {
      throw new Error('boom');
    }

    render(
      <ErrorBoundary fallbackTitle="Tab crashed">
        <Boom />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Tab crashed');
    spy.mockRestore();
  });
});
