import { useEffect, useRef, useState } from 'react';
import styles from './PlayerAccount.module.css';

let loading;
function loadGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve();
  return loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = resolve;
    script.onerror = () => { loading = null; reject(new Error('Google unavailable')); };
    document.head.appendChild(script);
  });
}

export default function GoogleButton({ onUnavailable, busy, onCredential }) {
  const host = useRef(null);
  const [status, setStatus] = useState('Loading Google…');
  const latest = useRef();
  latest.current = { busy, onCredential };

  useEffect(() => {
    let active = true;
    const node = host.current;
    async function start() {
      const response = await fetch('/api/player?google=1', { cache: 'no-store' });
      const { clientId, nonce } = await response.json();
      if (!active) return;
      if (!clientId) return setStatus('Google sign-in is unavailable');
      await loadGoogle();
      if (!active) return;
      const googleId = window.google.accounts.id;
      googleId.initialize({
        client_id: clientId, nonce, auto_select: false,
        callback: ({ credential }) => {
          if (active && !latest.current.busy) latest.current.onCredential(credential);
        }
      });
      googleId.renderButton(node, {
        type: 'standard', theme: 'outline', shape: 'rectangular', size: 'large',
        logo_alignment: 'left', text: 'signin_with',

      });
      setStatus('');
    }
    start().catch(() => { if (active) setStatus('Google unavailable. Try email below.'); });
    return () => { active = false; node.replaceChildren(); };
  }, []);

  return <>
    <div className={styles.google} aria-busy={busy}>
      <div ref={host} />
      {status && (
        <button type="button" className={styles.googleFallback} aria-disabled="true"
          title={status} onClick={() => onUnavailable(status)}>
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#EA4335"
                        d="M12 10.3v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8a6 6 0 0 1 0-12c1.7 0 3.1.6 4.1 1.6l2.8-2.8C17.1 3.2 14.8 2.2 12 2.2A9.8 9.8 0 0 0 2.2 12 9.8 9.8 0 0 0 12 21.8c5.7 0 9.5-4 9.5-9.6 0-.6-.1-1.2-.2-1.8z" />
                    <path fill="#FBBC05"
                        d="M3.3 7.4 6.5 9.8A6 6 0 0 1 12 6a5.8 5.8 0 0 1 4.1 1.6l2.8-2.8A9.8 9.8 0 0 0 3.3 7.4z" />
                    <path fill="#34A853"
                        d="M12 21.8c2.7 0 5-0.9 6.7-2.5l-3.1-2.4c-.9.7-2.1 1.1-3.6 1.1a6 6 0 0 1-5.5-3.8l-3.2 2.5A9.8 9.8 0 0 0 12 21.8z" />
                    <path fill="#4285F4"
                        d="M21.5 12.2c0-.6-.1-1.2-.2-1.8H12v3.9h5.5c-.2 1.2-.9 2.2-1.9 2.9l3.1 2.4c1.8-1.7 2.8-4.1 2.8-7.4z" />
          </svg>
          Sign in with Google
        </button>
      )}
    </div>
    <div className={styles.divider}>or</div>
  </>;
}
