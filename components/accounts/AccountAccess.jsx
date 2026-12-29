import { useState } from 'react';
import styles from './PlayerAccount.module.css';

export async function accessRequest(payload) {
  const response = await fetch('/api/player/access', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(12000),
  });
  if (response.ok) return;
  const errors = {
    400: 'Check the details and use the latest unexpired code.',
    401: 'Your session has expired. Sign in again.',
    403: payload.action === 'changePassword' ? 'Check your current password and try again.' : 'Request rejected. Reopen your account.',
    404: 'Account security services are not enabled yet.',
    429: 'Too many attempts. Please wait 15 minutes before trying again.',
  };
  throw new Error(errors[response.status] || 'Account service unavailable. Try again later.');
}

export default function AccountAccess({ initial, email, onBack, onDone }) {
  const [step, setStep] = useState(initial);
  const [address, setAddress] = useState(email || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const verify = step === 'verify' || step === 'requestVerification';
  const change = step === 'changePassword';
  const code = step === 'reset' || step === 'verify';
  const request = step === 'requestReset' || step === 'requestVerification';
  const titles = {
    requestVerification: 'Verify your email', verify: 'Verify your email',
    requestReset: 'Forgot password?', reset: 'Reset password', changePassword: 'Change password',
  };
  const labels = { requestVerification: 'Send verification code', verify: 'Verify email',
    requestReset: 'Send reset code', reset: 'Reset password', changePassword: 'Change password' };

  async function send(payload) {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await accessRequest(payload);
      if (payload.action === 'requestReset') setStep('reset');
      else if (payload.action === 'requestVerification') setStep('verify');
      else onDone(payload.action);
    } catch (err) {
      setError(err.name === 'Error' ? err.message : 'Connection interrupted. Check your inbox or sign in again.');
    } finally { setBusy(false); }
  }

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const payload = { action: step };
    if (step === 'requestReset') payload.email = address.trim();
    if (code) payload.code = fields.get('code').trim().toLowerCase();
    if (!request && !verify) {
      payload.password = fields.get('password');
      if (fields.get('confirmation') !== payload.password) return setError('The new passwords do not match.');
      if (change) {
        payload.current = fields.get('current');
        if (payload.current === payload.password) return setError('Choose a different password.');
      }
    }
    send(payload);
  }

  return <>
    <h2 id="player-title">{titles[step]}</h2>
    <p className={styles.subtitle}>
      {verify ? (code ? 'Enter the latest code for ' : 'Confirm your email address at ') + address + '.'
        : change ? 'Changing your password signs you out on all devices.'
        : code ? 'If this email has a password account, check your inbox for the latest reset code.'
        : 'Enter your account email. For Google-only accounts, use Sign in with Google.'}
      {code && ' Codes expire after 15 minutes.'}
    </p>
    <form key={step} method="post" onSubmit={submit}>
      {step === 'requestReset' && <input autoFocus type="email" aria-label="Email" placeholder="Email address"
        autoComplete="email" required maxLength={254} value={address} onChange={e => setAddress(e.target.value)} />}
      {code && <input autoFocus name="code" required aria-label="Email code" placeholder="Paste the email code"
        autoComplete="one-time-code" autoCapitalize="none" spellCheck={false} maxLength={68} />}
      {change && <input autoFocus type="password" name="current" required maxLength={128}
        aria-label="Current password" placeholder="Current password" autoComplete="current-password" />}
      {!verify && !request && <>
        <input type="password" name="password" required minLength={12} maxLength={128}
          aria-label="New password" placeholder="New password (12–128 characters)" autoComplete="new-password" />
        <input type="password" name="confirmation" required minLength={12} maxLength={128}
          aria-label="Confirm new password" placeholder="Confirm new password" autoComplete="new-password" />
      </>}
      <button className={styles.primary} disabled={busy}>{busy ? 'Please wait…' : labels[step]}</button>
    </form>
    {error && <p role="alert">{error}</p>}
    <div className={styles.meta}>
      {request && <button disabled={busy} onClick={() => { setError(''); setStep(verify ? 'verify' : 'reset'); }}>I have a code</button>}
      {code && (verify || address) && <button disabled={busy} onClick={() => {
        setStep(verify ? 'requestVerification' : 'requestReset');
        setError('');
      }}>Request another code</button>}
      <br />
      <button disabled={busy} onClick={onBack}>{verify ? 'Continue to profile' : change ? 'Back to profile' : 'Back to sign in'}</button>
    </div>
  </>;
}
