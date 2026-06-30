import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { DataTable, type Column } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { Pagination } from '../components/Pagination';
import { ConfirmModal } from '../components/ConfirmModal';
import { useList } from '../hooks/useList';
import { shopsApi } from '../services/admin';
import type { Shop } from '../types';

const STATUSES = ['ACTIVE', 'INACTIVE', 'PENDING_REVIEW', 'REJECTED'];

export function ShopsPage() {
  const list = useList<Shop>(shopsApi.list);
  const [toDelete, setToDelete] = useState<Shop | null>(null);

  const confirmDelete = async () => {
    if (!toDelete) return;
    await shopsApi.remove(toDelete.id);
    setToDelete(null);
    list.reload();
  };

  const columns: Column<Shop>[] = [
    { key: 'name', header: 'Shop', render: (s) => s.shopName },
    { key: 'owner', header: 'Owner', render: (s) => s.owner?.fullName ?? '—' },
    { key: 'loc', header: 'Location', render: (s) => [s.city, s.state].filter(Boolean).join(', ') || '—' },
    { key: 'status', header: 'Status', render: (s) => <StatusBadge label={s.status} /> },
    { key: 'verified', header: 'Verified', render: (s) => <StatusBadge label={s.isVerified ? 'YES' : 'NO'} tone={s.isVerified ? 'green' : 'gray'} /> },
    {
      key: 'set', header: 'Status', render: (s) => (
        <select value={s.status} onChange={(e) => shopsApi.setStatus(s.id, e.target.value).then(list.reload)}>
          {STATUSES.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      ),
    },
    { key: 'verify', header: '', render: (s) => <button className="btn sm" onClick={() => shopsApi.verify(s.id, !s.isVerified).then(list.reload)}>{s.isVerified ? 'Unverify' : 'Verify'}</button> },
    { key: 'del', header: '', render: (s) => <button className="btn sm danger" onClick={() => setToDelete(s)}>Delete</button> },
  ];

  return (
    <div>
      <PageHeader title="Shops" subtitle={`${list.meta.total} shops`} />
      <SearchFilterBar searchValue={list.search} onSearch={list.setSearch} placeholder="Search shop, city, service" />
      {list.error && <div className="error">{list.error}</div>}
      <DataTable columns={columns} rows={list.rows} rowKey={(s) => s.id} loading={list.loading} />
      <Pagination meta={list.meta} onPage={list.setPage} />
      <ConfirmModal open={!!toDelete} title="Delete shop" danger confirmLabel="Delete"
        message={`Delete "${toDelete?.shopName}"?`} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </div>
  );
}
