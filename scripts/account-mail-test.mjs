// Offline only. Capture the SMTP configuration and render real MIME messages
// to memory without opening a connection or loading any local credentials.
import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import { accountMailer } from '../lib/server/accountMail.mjs';

const original = nodemailer.createTransport;
const messages = [];
process.env.PLAYER_SMTP_USER = 'accounts@example.invalid';
process.env.PLAYER_SMTP_PASSWORD = 'test-only-mailbox-password';
nodemailer.createTransport = options => {
  assert.equal(options.host, 'smtp.hostinger.com');
  assert.equal(options.port, 465);
  assert(options.secure && options.tls.rejectUnauthorized);
  const stream = original({ streamTransport: true, buffer: true });
  return { sendMail: async data => messages.push(await stream.sendMail(data)) };
};

try {
  const send = accountMailer();
  const payload = { email: 'player@example.invalid', code: 'a'.repeat(32), expiresMinutes: 15 };
  for (const purpose of ['verify', 'reset']) {
    await send({ ...payload, purpose });
    const { envelope, message } = messages.at(-1);
    assert.deepEqual(envelope.to, [payload.email]);
    assert.equal(envelope.from, process.env.PLAYER_SMTP_USER);
    const text = message.toString();
    assert.match(text, purpose === 'verify' ? /Subject: Verify/ : /Subject: Reset/);
    assert(text.includes(payload.code) && text.includes('15 minutes'));
    assert(!text.includes(process.env.PLAYER_SMTP_PASSWORD));
  }
  await assert.rejects(send({ ...payload, email: 'a@example.invalid,other@example.invalid' }));
  await assert.rejects(send({ ...payload, email: 'a@example.invalid\r\nBcc: x@example.invalid' }));
  assert.equal(messages.length, 2);
  delete process.env.PLAYER_SMTP_PASSWORD;
  assert.throws(accountMailer);
} finally {
  nodemailer.createTransport = original;
}
console.log('SMTP settings, verification, recovery and recipient checks passed offline.');
