import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StatusBadge } from '../components/StatusBadge';
import { PageHeader } from '../components/PageHeader';
import { ConfirmModal } from '../components/ConfirmModal';
import { Pagination } from '../components/Pagination';

describe('StatusBadge', () => {
  it('maps known status to tone and formats label', () => {
    render(<StatusBadge label="PENDING_REVIEW" />);
    const el = screen.getByText('PENDING REVIEW');
    expect(el).toHaveClass('amber');
  });
  it('uses explicit tone override', () => {
    render(<StatusBadge label="YES" tone="green" />);
    expect(screen.getByText('YES')).toHaveClass('green');
  });
});

describe('PageHeader', () => {
  it('renders title, subtitle and actions', () => {
    render(<PageHeader title="Users" subtitle="3 total" actions={<button>Add</button>} />);
    expect(screen.getByText('Users')).toBeInTheDocument();
    expect(screen.getByText('3 total')).toBeInTheDocument();
    expect(screen.getByText('Add')).toBeInTheDocument();
  });
});

describe('ConfirmModal', () => {
  it('does not render when closed', () => {
    const { container } = render(<ConfirmModal open={false} title="x" message="y" onConfirm={() => {}} onCancel={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
  it('fires confirm and cancel', () => {
    let confirmed = false, cancelled = false;
    render(<ConfirmModal open title="Delete" message="Sure?" onConfirm={() => (confirmed = true)} onCancel={() => (cancelled = true)} />);
    fireEvent.click(screen.getByText('Confirm'));
    fireEvent.click(screen.getByText('Cancel'));
    expect(confirmed).toBe(true);
    expect(cancelled).toBe(true);
  });
});

describe('Pagination', () => {
  it('disables prev on first and next on last', () => {
    render(<Pagination meta={{ total: 5, page: 1, limit: 20, totalPages: 1 }} onPage={() => {}} />);
    expect(screen.getByText('Prev')).toBeDisabled();
    expect(screen.getByText('Next')).toBeDisabled();
  });
  it('advances page', () => {
    let page = 0;
    render(<Pagination meta={{ total: 60, page: 1, limit: 20, totalPages: 3 }} onPage={(p) => (page = p)} />);
    fireEvent.click(screen.getByText('Next'));
    expect(page).toBe(2);
  });
});
