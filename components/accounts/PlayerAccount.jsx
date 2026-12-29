'use client';

import { useEffect, useRef, useState } from 'react';
import { recordSession } from '../../lib/records/client.mjs';
import GoogleButton from './GoogleButton';
import styles from './PlayerAccount.module.css';

export default function PlayerAccount() {
  const [open, setOpen] = useState(false);
  const dialog = useRef(null);
  const [player, setPlayer] = useState(null);
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);

  async function request(payload) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/player', {
        cache: 'no-store',
        signal: AbortSignal.timeout(12000),
        ...(payload && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      });
      const data = await response.json();
      if (!response.ok) return setError(data.error || 'Please try again.');
      recordSession(response.headers.get('X-Record-Session'));
      setPlayer(data.player);
      if (payload) {
        reset();
        dialog.current?.close();
      }
    } catch {
      setError('Could not reach accounts. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { request(); }, []);

  function reset(next = false) {
    dialog.current?.querySelector('form')?.reset();
    setVisible(false);
    setSignup(next);
    setError('');
  }

  function submit(event) {
    event.preventDefault();
    if (busy) return;
    request({ ...Object.fromEntries(new FormData(event.currentTarget)), action: signup ? 'signup' : 'login' });
  }

  return <>
    <button className={styles.trigger} type="button" aria-haspopup="dialog" onClick={() => {
      dialog.current.showModal(); dialog.current.scrollTop = 0;
      setOpen(true);
      if (!busy) request();
    }}>{player ? player.name : 'Sign In'}</button>
    <dialog ref={dialog} className={styles.shell} aria-labelledby="player-title" onClose={() => { setOpen(false); reset(); }}
      onKeyDown={e => e.stopPropagation()} onKeyUp={e => e.stopPropagation()}>
      <section className={styles.card}>
        <button type="button" className={styles.close} aria-label="Close" onClick={() => dialog.current.close()}>×</button>
        <img className={styles.logo} width="60" height="60" src="/images/logo-gamiarc-website-by-subhra-prakash-mohanty-as-aiartz.webp" alt="" />
        <h2 id="player-title">{player ? 'Your account' : 'Sign in to Gamiarc'}</h2>
        {player ? <>
          <b>{player.name}</b>
          <p className={styles.subtitle}>{player.email}</p>
          <button className={styles.primary} disabled={busy} onClick={() => request({ action: 'logout' })}>Sign out</button>
        </> : <>
          <p className={styles.subtitle}>{signup ? 'Create an account to continue' : 'Welcome back'}</p>
          {open && <GoogleButton onUnavailable={setError} busy={busy} onCredential={credential => request({ action: 'google', credential })} />}
          <form key={String(signup)} onSubmit={submit} method="post">
            {signup && <input aria-label="Full name" placeholder="Enter your full name" name="name" autoComplete="name" required maxLength={48} />}
            <input aria-label="Email" placeholder="Enter your email address" name="email" type="email" autoComplete="email" required maxLength={254} />
            <div className={styles.password}>
              <input aria-label="Password" name="password" type={visible ? 'text' : 'password'} required minLength={signup ? 12 : 1}
                placeholder="Enter your password" title={signup ? "Use at least 12 characters" : undefined}
                maxLength={128} autoComplete={signup ? 'new-password' : 'current-password'} />
              <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                  {visible && <path d="M3 3L21 21"/>}
                </svg>
              </button>
            </div>
            <button className={styles.primary} disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button>
          </form>
          <p className={styles.meta}>{signup ? 'Already have an account?' : "Don't have an account?"} <button disabled={busy} onClick={() => reset(!signup)}>{signup ? 'Sign in' : 'Sign up'}</button></p>
        </>}
        {error && <p role="alert">{error}</p>}
      </section>
    </dialog>
  </>;
}
