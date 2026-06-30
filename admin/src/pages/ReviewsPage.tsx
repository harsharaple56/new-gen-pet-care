import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { DataTable, type Column } from '../components/DataTable';
import { Pagination } from '../components/Pagination';
import { ConfirmModal } from '../components/ConfirmModal';
import { useList } from '../hooks/useList';
import { reviewsApi } from '../services/admin';
import type { Review } from '../types';

export function ReviewsPage() {
  const list = useList<Review>(reviewsApi.list);
  const [toDelete, setToDelete] = useState<Review | null>(null);

  const confirmDelete = async () => {
    if (!toDelete) return;
    await reviewsApi.remove(toDelete.id);
    setToDelete(null);
    list.reload();
  };

  const columns: Column<Review>[] = [
    { key: 'user', header: 'User', render: (r) => r.user?.fullName ?? '—' },
    { key: 'shop', header: 'Shop', render: (r) => r.shop?.shopName ?? '—' },
    { key: 'rating', header: 'Rating', render: (r) => '★'.repeat(r.rating) },
    { key: 'comment', header: 'Comment', render: (r) => r.comment ?? '—' },
    { key: 'del', header: '', render: (r) => <button className="btn sm danger" onClick={() => setToDelete(r)}>Delete</button> },
  ];

  return (
    <div>
      <PageHeader title="Reviews" subtitle={`${list.meta.total} reviews`} />
      {list.error && <div className="error">{list.error}</div>}
      <DataTable columns={columns} rows={list.rows} rowKey={(r) => r.id} loading={list.loading} />
      <Pagination meta={list.meta} onPage={list.setPage} />
      <ConfirmModal open={!!toDelete} title="Delete review" danger confirmLabel="Delete"
        message="Delete this review?" onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </div>
  );
}
