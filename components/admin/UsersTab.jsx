import { useEffect, useState } from 'react';

export default function UsersTab() {
  const [query, setQuery] = useState('');
  const [pages, setPages] = useState([null]);
  const [result, setResult] = useState(null);
  const [revision, refresh] = useState(0);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ q: query });
    if (pages.at(-1)) params.set('before', pages.at(-1));
    setResult(null);
    fetch('/api/admin/users?' + params, { signal: controller.signal, cache: 'no-store' })
      .then(r => r.json()).then(data => {
        if (data.error) setMessage(data.error);
        else setResult(data);
      }).catch(() => { if (!controller.signal.aborted) setMessage('Could not load users.'); });
    return () => controller.abort();
  }, [query, pages, revision]);

  async function manage(user, action) {
    const label = { restore: 'Restore access for', suspend: 'Suspend and sign out', revoke: 'Sign out all devices for' }[action];
    if (!window.confirm(label + ' ' + user.email + '?')) return;
    setSaving(true);
    try {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: user.id, action }),
      });
      const data = await response.json();
      if (!response.ok) return setMessage(data.error);
      setMessage('Account updated.');
      refresh(n => n + 1);
    } catch { setMessage('Could not confirm update. Refresh to check.'); }
    finally { setSaving(false); }
  }

  return <div className="space-y-4">
    <form className="flex flex-wrap gap-2" onSubmit={event => {
      event.preventDefault();
      setQuery(event.currentTarget.elements.search.value.trim());
      setPages([null]);
      setMessage('');
    }}>
      <input type="search" name="search" aria-label="Find users" placeholder="Name, username or email" maxLength={80}
        className="min-w-0 flex-1 rounded-lg bg-slate-900 border border-white/20 px-3 py-2 text-white" />
      <button className="ga-button" disabled={saving}>Search</button>
    </form>
    <p role="status">{message || (!result ? 'Loading users…' : !result.users.length ? 'No users found.' : '')}</p>
    {result?.users.map(user => <article key={user.id} className="flex flex-wrap gap-4 items-center justify-between rounded-xl border border-white/10 bg-slate-900 p-4">
      <div className="min-w-0 text-sm text-slate-300 space-y-1" style={{ overflowWrap: 'anywhere' }}>
        <strong className="text-white">{user.name}</strong> @{user.username}
        <p>{user.email} · {user.google ? 'Google' : 'Password'} · {user.verified ? 'Verified' : 'Unverified'}</p>
        <p className="text-xs">Joined {new Date(user.joined).toLocaleDateString()} · Last login {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Unknown'}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="ga-pill">{user.status}</span>
        {user.status === 'active' && <button className="ga-button" disabled={saving} onClick={() => manage(user, 'revoke')}>Sign out devices</button>}
        <button className="ga-button" disabled={saving} onClick={() => manage(user, user.status === 'active' ? 'suspend' : 'restore')}>
          {user.status === 'active' ? 'Suspend' : 'Restore'}
        </button>
      </div>
    </article>)}
    <div className="flex items-center gap-3">
      <button className="ga-button" disabled={saving || pages.length === 1} onClick={() => setPages(pages.slice(0,-1))}>Previous</button>
      Page {pages.length}
      <button className="ga-button" disabled={saving || !result?.more} onClick={() => setPages([...pages, result.users.at(-1).id])}>Next</button>
    </div>
  </div>;
}

