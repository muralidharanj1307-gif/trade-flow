import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TablePagination } from '../TablePagination';

describe('TablePagination', () => {
  it('disables the Previous button when page is 1', () => {
    render(<TablePagination page={1} totalPages={10} onPageChange={() => {}} />);
    expect(screen.getByRole('button', { name: /previous page/i })).toBeDisabled();
  });

  it('disables the Next button when page equals totalPages', () => {
    render(<TablePagination page={10} totalPages={10} onPageChange={() => {}} />);
    expect(screen.getByRole('button', { name: /next page/i })).toBeDisabled();
  });

  it('calls onPageChange with page+1 when Next is clicked', () => {
    const onPageChange = vi.fn();
    render(<TablePagination page={3} totalPages={10} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it('calls onPageChange with page-1 when Previous is clicked', () => {
    const onPageChange = vi.fn();
    render(<TablePagination page={3} totalPages={10} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole('button', { name: /previous page/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('shows "Page 3 of 10" when page=3 and totalPages=10', () => {
    render(<TablePagination page={3} totalPages={10} onPageChange={() => {}} />);
    expect(screen.getByText('Page 3 of 10')).toBeInTheDocument();
  });
});
