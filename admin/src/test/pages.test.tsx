import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const mocks = vi.hoisted(() => {
  const list = (data: unknown[]) => vi.fn().mockResolvedValue({ data, meta: { total: data.length, page: 1, limit: 20, totalPages: 1 } });
  return { list, remove: vi.fn().mockResolvedValue({}), setStatus: vi.fn().mockResolvedValue({}), verify: vi.fn().mockResolvedValue({}), setNote: vi.fn().mockResolvedValue({}), msgs: vi.fn().mockResolvedValue([{ id: 'm', message: 'hi', senderId: '1', createdAt: '' }]), create: vi.fn().mockResolvedValue({}), update: vi.fn().mockResolvedValue({ key: 'k', value: 'v', type: 'string', id: '1', updatedAt: '' }) };
});

vi.mock('../services/admin', () => ({
  petsApi: { list: mocks.list([{ id: '1', name: 'Rex', type: 'Dog', breed: 'Lab', price: 100, status: 'ACTIVE', owner: { fullName: 'Al' } }]), setStatus: mocks.setStatus, remove: mocks.remove },
  shopsApi: { list: mocks.list([{ id: '1', shopName: 'PetZone', city: 'NY', state: 'NY', status: 'ACTIVE', isVerified: false, owner: { fullName: 'Al' } }]), setStatus: mocks.setStatus, verify: mocks.verify, remove: mocks.remove },
  reportsApi: { list: mocks.list([{ id: '1', reason: 'Spam', status: 'OPEN', adminNote: null, petId: 'p', shopId: null, targetUserId: null }]), setStatus: mocks.setStatus, setNote: mocks.setNote },
  reviewsApi: { list: mocks.list([{ id: '1', rating: 5, comment: 'Nice', user: { fullName: 'Al' }, shop: { shopName: 'PetZone' } }]), remove: mocks.remove },
  chatsApi: { list: mocks.list([{ id: '1', lastMessage: 'hi', sender: { fullName: 'A' }, receiver: { fullName: 'B' } }]), messages: mocks.msgs },
  notificationsApi: { list: mocks.list([{ id: '1', title: 'T', body: 'B', type: 'GENERAL', createdAt: '2024-01-01' }]), create: mocks.create },
  settingsApi: { list: vi.fn().mockResolvedValue([{ id: '1', key: 'supportEmail', value: 'x@y.dev', type: 'string', updatedAt: '' }]), update: mocks.update },
  dashboardApi: { summary: vi.fn().mockResolvedValue({ counts: { totalUsers: 1, totalPets: 1, activePets: 1, soldPets: 0, totalShops: 1, verifiedShops: 1, openReports: 0, totalReviews: 1 }, charts: { petStatus: [{ name: 'ACTIVE', value: 1 }], shopVerification: [{ name: 'Verified', value: 1 }], reportStatus: [{ name: 'OPEN', value: 0 }] }, recentUsers: [], recentPets: [], recentShops: [], recentReports: [] }) },
}));

import { PetsPage } from '../pages/PetsPage';
import { ShopsPage } from '../pages/ShopsPage';
import { ReportsPage } from '../pages/ReportsPage';
import { ReviewsPage } from '../pages/ReviewsPage';
import { ChatsPage } from '../pages/ChatsPage';
import { NotificationsPage } from '../pages/NotificationsPage';
import { SettingsPage } from '../pages/SettingsPage';
import { DashboardPage } from '../pages/DashboardPage';

describe('management pages', () => {
  beforeEach(() => vi.clearAllMocks());

  it('PetsPage lists & deletes', async () => {
    render(<PetsPage />);
    await waitFor(() => screen.getByText('Rex'));
    fireEvent.click(screen.getByText('Delete'));
    const dels = screen.getAllByText('Delete');
    fireEvent.click(dels[dels.length - 1]);
    await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith('1'));
  });

  it('ShopsPage verifies', async () => {
    render(<ShopsPage />);
    await waitFor(() => screen.getByText('PetZone'));
    fireEvent.click(screen.getByText('Verify'));
    await waitFor(() => expect(mocks.verify).toHaveBeenCalledWith('1', true));
  });

  it('ReportsPage shows reports', async () => {
    render(<ReportsPage />);
    await waitFor(() => expect(screen.getByText('Spam')).toBeInTheDocument());
  });

  it('ReviewsPage shows reviews', async () => {
    render(<ReviewsPage />);
    await waitFor(() => expect(screen.getByText('Nice')).toBeInTheDocument());
  });

  it('ChatsPage views messages', async () => {
    render(<ChatsPage />);
    await waitFor(() => screen.getByText('View'));
    fireEvent.click(screen.getByText('View'));
    await waitFor(() => expect(screen.getByText('hi')).toBeInTheDocument());
  });

  it('NotificationsPage sends', async () => {
    render(<NotificationsPage />);
    await waitFor(() => screen.getByText('T'));
    fireEvent.change(screen.getByPlaceholderText('Title'), { target: { value: 'Hello' } });
    fireEvent.click(screen.getByText('Send'));
    await waitFor(() => expect(mocks.create).toHaveBeenCalled());
  });

  it('SettingsPage saves', async () => {
    render(<SettingsPage />);
    await waitFor(() => screen.getByText('supportEmail'));
    fireEvent.click(screen.getByText('Save'));
    await waitFor(() => expect(mocks.update).toHaveBeenCalled());
  });

  it('DashboardPage renders counts', async () => {
    render(<MemoryRouter><DashboardPage /></MemoryRouter>);
    await waitFor(() => expect(screen.getByText('Total Users')).toBeInTheDocument());
  });
});
