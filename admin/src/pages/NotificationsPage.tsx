import { useState, type FormEvent } from 'react';
import { PageHeader } from '../components/PageHeader';
import { DataTable, type Column } from '../components/DataTable';
import { Pagination } from '../components/Pagination';
import { useList } from '../hooks/useList';
import { notificationsApi } from '../services/admin';
import { getErrorMessage } from '../services/api';
import type { Notification } from '../types';

export function NotificationsPage() {
  const list = useList<Notification>(notificationsApi.list);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [targetType, setTargetType] = useState('ALL');
  const [targetRole, setTargetRole] = useState('USER');
  const [msg, setMsg] = useState('');

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setMsg('');
    try {
      await notificationsApi.create({ title, body, targetType, targetRole: targetType === 'ROLE' ? targetRole : undefined });
      setTitle(''); setBody('');
      setMsg('Notification sent');
      list.reload();
    } catch (err) {
      setMsg(getErrorMessage(err));
    }
  };

  const columns: Column<Notification>[] = [
    { key: 'title', header: 'Title', render: (n) => n.title },
    { key: 'body', header: 'Body', render: (n) => n.body ?? '—' },
    { key: 'type', header: 'Type', render: (n) => n.type },
    { key: 'date', header: 'Sent', render: (n) => new Date(n.createdAt).toLocaleString() },
  ];

  return (
    <div>
      <PageHeader title="Notifications" subtitle="Broadcast & history" />
      <form className="card stat" onSubmit={send} style={{ marginBottom: 20 }}>
        <h4>Send notification</h4>
        {msg && <div style={{ color: 'var(--success)' }}>{msg}</div>}
        <div className="filter-bar">
          <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input placeholder="Body" value={body} onChange={(e) => setBody(e.target.value)} style={{ flex: 1 }} />
          <select value={targetType} onChange={(e) => setTargetType(e.target.value)}>
            <option value="ALL">All users</option>
            <option value="ROLE">By role</option>
          </select>
          {targetType === 'ROLE' && (
            <select value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
              <option value="USER">User</option>
              <option value="SHOP_OWNER">Shop Owner</option>
              <option value="ADMIN">Admin</option>
            </select>
          )}
          <button className="btn primary" type="submit">Send</button>
        </div>
      </form>
      <DataTable columns={columns} rows={list.rows} rowKey={(n) => n.id} loading={list.loading} />
      <Pagination meta={list.meta} onPage={list.setPage} />
    </div>
  );
}
