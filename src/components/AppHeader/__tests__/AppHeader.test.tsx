import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import AppHeader from '../AppHeader';

describe('AppHeader', () => {
  it('displays the application name', () => {
    render(<AppHeader />);
    expect(screen.getByText('TradeFlow')).toBeInTheDocument();
  });

  it('displays the subtitle', () => {
    render(<AppHeader />);
    expect(screen.getByText('Trade Matching & Monitoring System')).toBeInTheDocument();
  });
});
