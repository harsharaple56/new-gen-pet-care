import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DataTable, type Column } from '../components/DataTable';
import { SearchFilterBar } from '../components/SearchFilterBar';

interface Row { id: string; name: string; }
const cols: Column<Row>[] = [{ key: 'name', header: 'Name', render: (r) => r.name }];

describe('DataTable', () => {
  it('shows loading', () => {
    render(<DataTable columns={cols} rows={[]} rowKey={(r) => r.id} loading />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });
  it('shows empty message', () => {
    render(<DataTable columns={cols} rows={[]} rowKey={(r) => r.id} empty="Nothing here" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
  it('renders rows', () => {
    render(<DataTable columns={cols} rows={[{ id: '1', name: 'Alex' }]} rowKey={(r) => r.id} />);
    expect(screen.getByText('Alex')).toBeInTheDocument();
  });
});

describe('SearchFilterBar', () => {
  beforeEach(() => vi.useFakeTimers());
  it('debounces search', async () => {
    const onSearch = vi.fn();
    render(<SearchFilterBar searchValue="" onSearch={onSearch} />);
    fireEvent.change(screen.getByLabelText('search'), { target: { value: 'dog' } });
    vi.advanceTimersByTime(400);
    vi.useRealTimers();
    await waitFor(() => expect(onSearch).toHaveBeenCalledWith('dog'));
  });
});
