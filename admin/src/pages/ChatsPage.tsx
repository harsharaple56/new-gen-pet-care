import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { DataTable, type Column } from '../components/DataTable';
import { Pagination } from '../components/Pagination';
import { useList } from '../hooks/useList';
import { chatsApi } from '../services/admin';
import type { Chat, Message } from '../types';

export function ChatsPage() {
  const list = useList<Chat>(chatsApi.list);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [activeName, setActiveName] = useState('');

  const view = async (chat: Chat) => {
    setActiveName(`${chat.sender?.fullName ?? '?'} ↔ ${chat.receiver?.fullName ?? '?'}`);
    setMessages(await chatsApi.messages(chat.id));
  };

  const columns: Column<Chat>[] = [
    { key: 'sender', header: 'Sender', render: (c) => c.sender?.fullName ?? '—' },
    { key: 'receiver', header: 'Receiver', render: (c) => c.receiver?.fullName ?? '—' },
    { key: 'last', header: 'Last message', render: (c) => c.lastMessage ?? '—' },
    { key: 'view', header: '', render: (c) => <button className="btn sm" onClick={() => view(c)}>View</button> },
  ];

  return (
    <div>
      <PageHeader title="Chats" subtitle={`${list.meta.total} conversations`} />
      {list.error && <div className="error">{list.error}</div>}
      <DataTable columns={columns} rows={list.rows} rowKey={(c) => c.id} loading={list.loading} />
      <Pagination meta={list.meta} onPage={list.setPage} />
      {messages && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal" style={{ width: 480, maxHeight: '70vh', overflow: 'auto' }}>
            <h3>{activeName}</h3>
            {messages.length === 0 ? <p>No messages</p> : messages.map((m) => (
              <p key={m.id} style={{ fontSize: 14 }}>{m.message ?? '[image]'}</p>
            ))}
            <div className="modal-actions">
              <button className="btn" onClick={() => setMessages(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
