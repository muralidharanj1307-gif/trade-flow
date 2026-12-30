import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import AppHeader from '../AppHeader';

describe('AppHeader', () => {
  it('displays the application name', () => {
    render(<AppHeader activeScreen="dashboard" onNavigate={vi.fn()} />);
    expect(screen.getByText('TradeFlow')).toBeInTheDocument();
  });

  it('displays the subtitle', () => {
    render(<AppHeader activeScreen="dashboard" onNavigate={vi.fn()} />);
    expect(screen.getByText('Trade Matching & Monitoring System')).toBeInTheDocument();
  });
});
