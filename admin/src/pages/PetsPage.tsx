import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { DataTable, type Column } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { Pagination } from '../components/Pagination';
import { ConfirmModal } from '../components/ConfirmModal';
import { useList } from '../hooks/useList';
import { petsApi } from '../services/admin';
import type { Pet } from '../types';

const STATUSES = ['ACTIVE', 'SOLD', 'INACTIVE', 'PENDING_REVIEW', 'REJECTED'];

export function PetsPage() {
  const list = useList<Pet>(petsApi.list);
  const [status, setStatus] = useState('');
  const [toDelete, setToDelete] = useState<Pet | null>(null);

  const confirmDelete = async () => {
    if (!toDelete) return;
    await petsApi.remove(toDelete.id);
    setToDelete(null);
    list.reload();
  };

  const columns: Column<Pet>[] = [
    { key: 'name', header: 'Name', render: (p) => p.name },
    { key: 'type', header: 'Type', render: (p) => `${p.type}${p.breed ? ` · ${p.breed}` : ''}` },
    { key: 'owner', header: 'Owner', render: (p) => p.owner?.fullName ?? '—' },
    { key: 'price', header: 'Price', render: (p) => `$${p.price}` },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge label={p.status} /> },
    {
      key: 'set', header: 'Set Status', render: (p) => (
        <select value={p.status} onChange={(e) => petsApi.setStatus(p.id, e.target.value).then(list.reload)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      ),
    },
    { key: 'del', header: '', render: (p) => <button className="btn sm danger" onClick={() => setToDelete(p)}>Delete</button> },
  ];

  return (
    <div>
      <PageHeader title="Pets" subtitle={`${list.meta.total} listings`} />
      <SearchFilterBar searchValue={list.search} onSearch={list.setSearch} placeholder="Search name, breed, city">
        <select value={status} onChange={(e) => { setStatus(e.target.value); list.setFilters(e.target.value ? { status: e.target.value } : {}); }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </SearchFilterBar>
      {list.error && <div className="error">{list.error}</div>}
      <DataTable columns={columns} rows={list.rows} rowKey={(p) => p.id} loading={list.loading} />
      <Pagination meta={list.meta} onPage={list.setPage} />
      <ConfirmModal open={!!toDelete} title="Delete pet" danger confirmLabel="Delete"
        message={`Delete listing "${toDelete?.name}"?`} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </div>
  );
}
