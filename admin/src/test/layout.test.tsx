import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

const state = vi.hoisted(() => ({ user: null as unknown, initialized: true, logout: vi.fn() }));
vi.mock('../store/authStore', () => ({
  useAuthStore: (sel: (s: unknown) => unknown) => sel({ user: state.user, initialized: state.initialized, logout: state.logout }),
}));

import { ProtectedRoute } from '../components/ProtectedRoute';
import { Layout } from '../components/Layout';

describe('ProtectedRoute', () => {
  beforeEach(() => { state.user = null; state.initialized = true; });

  it('redirects to login when unauthenticated', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<ProtectedRoute><div>secret</div></ProtectedRoute>} />
          <Route path="/login" element={<div>login page</div>} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByText('login page')).toBeInTheDocument();
  });

  it('shows loading before init', () => {
    state.initialized = false;
    render(<MemoryRouter><ProtectedRoute><div>x</div></ProtectedRoute></MemoryRouter>);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it('renders children when authed', () => {
    state.user = { id: '1', fullName: 'Admin' };
    render(<MemoryRouter><ProtectedRoute><div>secret</div></ProtectedRoute></MemoryRouter>);
    expect(screen.getByText('secret')).toBeInTheDocument();
  });
});

describe('Layout', () => {
  it('renders nav and logs out', () => {
    state.user = { fullName: 'Admin' };
    render(<MemoryRouter><Layout /></MemoryRouter>);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Logout'));
    expect(state.logout).toHaveBeenCalled();
  });
});
