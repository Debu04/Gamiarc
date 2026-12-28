'use client';

import Link from 'next/link';
import React from 'react';
import AdminAdManagerPanel from '../ads/AdminAdManagerPanel';

export default function AdminCenterShell({ locked, configured }) {
  const [error, setError] = React.useState('');
  const [visible, setVisible] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  async function signIn(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError('');
    const password = new FormData(event.currentTarget).get('password');
    try {
      const response = await fetch('/api/admin/ads/auth', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (response.ok) return window.location.reload();
      setError((await response.json()).error || 'Sign-in failed.');
    } catch {
      setError('Unable to sign in. Please try again.');
    }
    setPending(false);
  }
  if (locked) return (
    <section className="admin-login" aria-labelledby="login-title">
      <div className="login-wrap">
        <div className="login-card">
          <div>
            <Link href="/" className="login-brand">
              <img src="/images/logo-gamiarc-website-by-subhra-prakash-mohanty-as-aiartz.webp" width="40" height="40" alt="" />
              GamiArc
            </Link>
            <h1 id="login-title">Sign in</h1>
            <p>Continue to GamiArc Admin Center</p>
          </div>
          {configured ? (
            <form method="post" onSubmit={signIn}>
              <div className="login-field">
                <input id="admin-password" name="password" type={visible ? 'text' : 'password'}
                  autoComplete="current-password" required placeholder=" " aria-describedby="login-error"
                  onChange={() => setError('')} />
                <label htmlFor="admin-password">Admin password</label>
              </div>
              <label className="login-show">
                <input type="checkbox" checked={visible} onChange={event => setVisible(event.target.checked)} />
                Show password
              </label>
              <div id="login-error" role="alert">{error}</div>
              <button type="submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
            </form>
          ) : <p>Admin sign-in is unavailable. Contact the site owner for access.</p>}
        </div>
        <Link href="/" className="login-back"><span aria-hidden="true">←</span> Back to GamiArc</Link>
      </div>
    </section>
  );
  return (
    <div className="ga-admin">
      <AdminAdManagerPanel embedded />
    </div>
  );
}
