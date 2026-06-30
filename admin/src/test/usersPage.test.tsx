import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const { removeMock, setRoleMock, listMock } = vi.hoisted(() => ({
  removeMock: vi.fn().mockResolvedValue({}),
  setRoleMock: vi.fn().mockResolvedValue({}),
  listMock: vi.fn().mockResolvedValue({
    data: [{ id: '1', fullName: 'Alex', email: 'a@b.dev', role: 'USER', city: 'NY', state: 'NY' }],
    meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
  }),
}));

vi.mock('../services/admin', () => ({
  usersApi: { list: (p: unknown) => listMock(p), remove: removeMock, setRole: setRoleMock },
}));

import { UsersPage } from '../pages/UsersPage';

describe('UsersPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('lists users and opens delete confirm', async () => {
    render(<UsersPage />);
    await waitFor(() => expect(screen.getByText('Alex')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Delete'));
    expect(screen.getByText(/Delete Alex/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Cancel'));
    await waitFor(() => expect(screen.queryByText(/cannot be undone/)).toBeNull());
  });

  it('confirms deletion', async () => {
    render(<UsersPage />);
    await waitFor(() => screen.getByText('Alex'));
    fireEvent.click(screen.getByText('Delete'));
    const buttons = screen.getAllByText('Delete');
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => expect(removeMock).toHaveBeenCalledWith('1'));
  });
});
