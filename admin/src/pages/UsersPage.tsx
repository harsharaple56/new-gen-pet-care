import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { DataTable, type Column } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { Pagination } from '../components/Pagination';
import { ConfirmModal } from '../components/ConfirmModal';
import { useList } from '../hooks/useList';
import { usersApi } from '../services/admin';
import type { AdminUser } from '../types';

export function UsersPage() {
  const list = useList<AdminUser>(usersApi.list);
  const [role, setRole] = useState('');
  const [toDelete, setToDelete] = useState<AdminUser | null>(null);

  const applyRole = (value: string) => {
    setRole(value);
    list.setFilters(value ? { role: value } : {});
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    await usersApi.remove(toDelete.id);
    setToDelete(null);
    list.reload();
  };

  const columns: Column<AdminUser>[] = [
    { key: 'name', header: 'Name', render: (u) => u.fullName },
    { key: 'email', header: 'Email', render: (u) => u.email },
    { key: 'role', header: 'Role', render: (u) => <StatusBadge label={u.role} /> },
    { key: 'loc', header: 'Location', render: (u) => [u.city, u.state].filter(Boolean).join(', ') || '—' },
    {
      key: 'role-action', header: 'Set Role', render: (u) => (
        <select value={u.role} onChange={(e) => usersApi.setRole(u.id, e.target.value).then(list.reload)}>
          <option value="USER">USER</option>
          <option value="SHOP_OWNER">SHOP_OWNER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      ),
    },
    { key: 'del', header: '', render: (u) => <button className="btn sm danger" onClick={() => setToDelete(u)}>Delete</button> },
  ];

  return (
    <div>
      <PageHeader title="Users" subtitle={`${list.meta.total} registered`} />
      <SearchFilterBar searchValue={list.search} onSearch={list.setSearch} placeholder="Search name, email, phone">
        <select value={role} onChange={(e) => applyRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="USER">User</option>
          <option value="SHOP_OWNER">Shop Owner</option>
          <option value="ADMIN">Admin</option>
        </select>
      </SearchFilterBar>
      {list.error && <div className="error">{list.error}</div>}
      <DataTable columns={columns} rows={list.rows} rowKey={(u) => u.id} loading={list.loading} />
      <Pagination meta={list.meta} onPage={list.setPage} />
      <ConfirmModal open={!!toDelete} title="Delete user" danger confirmLabel="Delete"
        message={`Delete ${toDelete?.fullName}? This cannot be undone.`}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </div>
  );
}
