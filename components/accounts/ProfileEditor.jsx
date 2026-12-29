import { useEffect, useState } from 'react';
import { avatars } from '../../lib/accounts/avatars.mjs';
import styles from './PlayerAccount.module.css';

const labels = ['GamiArc', 'Tic-Tac-Toe', 'Ludo', 'Sudoku', 'Nexus', 'Gravity Shift', 'Prism'];

export default function ProfileEditor({ player, onSave, onAccess }) {
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/player/profile', { signal: controller.signal, cache: 'no-store' })
      .then(r => r.json()).then(data => {
        if (data.error) return setMessage(data.error);
        if (data.email !== player.email) return setMessage('Reopen your account to refresh.');
        setProfile(data);
      }).catch(() => { if (!controller.signal.aborted) setMessage('Profile unavailable.'); });
    return () => controller.abort();
  }, [player.email]);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const { name, username, avatar, owner } = profile;
      const response = await fetch('/api/player/profile', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, username, avatar, owner }),
      });
      const data = await response.json();
      if (!response.ok) return setMessage(data.error);
      setProfile(data);
      onSave({ name: data.name, email: data.email });
      setMessage('Profile saved.');
    } catch { setMessage('Could not confirm the save. Reopen your profile to check.'); }
    finally { setSaving(false); }
  }

  function change(field, value) {
    setMessage('');
    setProfile({ ...profile, [field]: value });
  }

  return <>
    <p className={styles.subtitle}>{player.email}</p>
    {profile && <form onSubmit={save} className={styles.profile}>
      <div>{profile.google ? 'Google' : 'Email'} · {profile.verified ? 'Verified' : 'Unverified'} · Joined {new Date(profile.joined).toLocaleDateString()}</div>
      <fieldset disabled={saving}>
        <legend>Choose your avatar</legend>
        <div className={styles.avatars}>
          {avatars.map((src, i) => <button key={src} type="button" aria-label={labels[i]}
            aria-pressed={profile.avatar === src} onClick={() => change('avatar', src)}>
            <img alt="" src={src} width="40" height="40" />
          </button>)}
        </div>
      </fieldset>
      <label>Display name<input required disabled={saving} maxLength={48} value={profile.name} onChange={e => change('name', e.target.value)} /></label>
      <label>Public username<input required disabled={saving} minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]{3,24}" value={profile.username || ''} onChange={e => change('username', e.target.value)} /></label>
      <small>Use letters, numbers or underscores. This name appears on leaderboards if you opt in.</small>
      <button className={styles.primary} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
    </form>}
    {profile && <div className={styles.meta}>
      {!profile.verified && <button disabled={saving} onClick={() => onAccess('requestVerification')}>Verify email</button>}
      {!profile.google && <button disabled={saving} onClick={() => onAccess('changePassword')}>Change password</button>}
    </div>}
    <p role="status" className={styles.meta}>{message || (!profile && 'Loading profile…')}</p>
  </>;
}

