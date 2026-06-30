import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { DataTable, type Column } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { Pagination } from '../components/Pagination';
import { useList } from '../hooks/useList';
import { reportsApi } from '../services/admin';
import type { Report } from '../types';

const STATUSES = ['OPEN', 'REVIEWED', 'RESOLVED'];

export function ReportsPage() {
  const list = useList<Report>(reportsApi.list);
  const [status, setStatus] = useState('');

  const entity = (r: Report) => (r.petId ? 'Pet' : r.shopId ? 'Shop' : r.targetUserId ? 'User' : '—');

  const saveNote = async (r: Report) => {
    const note = window.prompt('Admin note', r.adminNote ?? '');
    if (note === null) return;
    await reportsApi.setNote(r.id, note);
    list.reload();
  };

  const columns: Column<Report>[] = [
    { key: 'reason', header: 'Reason', render: (r) => r.reason },
    { key: 'target', header: 'Target', render: (r) => entity(r) },
    { key: 'note', header: 'Note', render: (r) => r.adminNote ?? '—' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge label={r.status} /> },
    {
      key: 'set', header: 'Set Status', render: (r) => (
        <select value={r.status} onChange={(e) => reportsApi.setStatus(r.id, e.target.value).then(list.reload)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      ),
    },
    { key: 'noteBtn', header: '', render: (r) => <button className="btn sm" onClick={() => saveNote(r)}>Note</button> },
  ];

  return (
    <div>
      <PageHeader title="Reports" subtitle={`${list.meta.total} reports`} />
      <div className="filter-bar">
        <select value={status} onChange={(e) => { setStatus(e.target.value); list.setFilters(e.target.value ? { status: e.target.value } : {}); }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {list.error && <div className="error">{list.error}</div>}
      <DataTable columns={columns} rows={list.rows} rowKey={(r) => r.id} loading={list.loading} />
      <Pagination meta={list.meta} onPage={list.setPage} />
    </div>
  );
}
