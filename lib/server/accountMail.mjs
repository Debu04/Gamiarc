import nodemailer from 'nodemailer';

// A mailbox must resolve to one plain address, never a list or header.
function mailbox(value) {
  if (typeof value !== 'string' || value.length > 254 ||
      !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(value)) {
    throw new Error('Invalid account mail address');
  }
  return value;
}

// Resolve credentials only on the server when a code is requested. No SMTP
// connections at startup, during gameplay or while checking login sessions.
export function accountMailer() {
  const user = process.env.PLAYER_SMTP_USER;
  const pass = process.env.PLAYER_SMTP_PASSWORD;
  if (user || pass) {
    if (!pass) throw new Error('Incomplete mailbox configuration');
    const from = mailbox(user);
    const transport = nodemailer.createTransport({
      host: 'smtp.hostinger.com', port: 465, secure: true,
      tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
      auth: { user, pass },
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
      disableFileAccess: true, disableUrlAccess: true,
    });
    return async ({ email, purpose, code, expiresMinutes }) => {
      const reset = purpose === 'reset';
      const subject = reset ? 'Reset your GamiArc password' : 'Verify your GamiArc email';
      const to = mailbox(email);
      await transport.sendMail({
        from: { name: 'GamiArc', address: from }, to: { address: to, name: '' },
        envelope: { from, to: [to] }, subject,
        text: [
          subject, '', 'Enter this code in the GamiArc account window:', '', code, '',
          'This code expires in ' + expiresMinutes + ' minutes. Use only the latest code.',
          'Never share it with anyone, including support.',
          'If you did not request this email, ignore it.',
        ].join('\n'),
      });
    };
  }

  // Preserve the existing HTTPS adapter for installations already using it.
  const url = new URL(process.env.PLAYER_MAIL_ENDPOINT);
  const secret = process.env.PLAYER_MAIL_SECRET;
  if (url.protocol !== 'https:' || !secret || secret.length < 32) throw new Error('Mail unavailable');
  return async payload => {
    const response = await fetch(url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(4000),
      headers: { Authorization: 'Bearer ' + secret, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error('Delivery failed');
  };
}
