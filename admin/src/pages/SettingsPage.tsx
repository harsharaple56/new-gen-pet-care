import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { settingsApi } from '../services/admin';
import { getErrorMessage } from '../services/api';
import type { AppSetting } from '../types';

export function SettingsPage() {
  const [settings, setSettings] = useState<AppSetting[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    settingsApi.list().then((s) => {
      setSettings(s);
      setDrafts(Object.fromEntries(s.map((x) => [x.key, x.value])));
    }).catch((e) => setError(getErrorMessage(e)));
  }, []);

  const save = async (s: AppSetting) => {
    setMsg(''); setError('');
    try {
      const updated = await settingsApi.update(s.key, drafts[s.key], s.type);
      setSettings((prev) => prev.map((p) => (p.key === s.key ? updated : p)));
      setMsg(`Saved ${s.key}`);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Application configuration" />
      {msg && <div style={{ color: 'var(--success)' }}>{msg}</div>}
      {error && <div className="error">{error}</div>}
      <div className="card stat">
        {settings.length === 0 ? <p style={{ color: 'var(--muted)' }}>No settings configured.</p> : settings.map((s) => (
          <div key={s.key} style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
            <strong style={{ width: 180 }}>{s.key}</strong>
            <input value={drafts[s.key] ?? ''} onChange={(e) => setDrafts({ ...drafts, [s.key]: e.target.value })} style={{ flex: 1 }} />
            <span style={{ color: 'var(--muted)' }}>{s.type}</span>
            <button className="btn primary sm" onClick={() => save(s)}>Save</button>
          </div>
        ))}
      </div>
    </div>
  );
}
