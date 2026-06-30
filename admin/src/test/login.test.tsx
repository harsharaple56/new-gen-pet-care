import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const loginMock = vi.fn();
vi.mock('../store/authStore', () => ({
  useAuthStore: (sel: (s: unknown) => unknown) => sel({ login: loginMock, loading: false }),
}));

import { LoginPage } from '../pages/LoginPage';

describe('LoginPage', () => {
  beforeEach(() => loginMock.mockReset());

  it('submits credentials', async () => {
    loginMock.mockResolvedValue(undefined);
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('password'), { target: { value: 'admin123' } });
    fireEvent.click(screen.getByText('Sign In'));
    await waitFor(() => expect(loginMock).toHaveBeenCalledWith('admin@petpremium.dev', 'admin123'));
  });

  it('renders the form fields', () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    expect(screen.getByLabelText('email')).toBeInTheDocument();
    expect(screen.getByLabelText('password')).toBeInTheDocument();
    expect(screen.getByText('Sign In')).toBeInTheDocument();
  });
});
