import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
let active = 0;

export async function passwordHash(password, salt = randomBytes(16).toString('hex')) {
  if (active >= 2) throw new Error('Password service busy');
  active++;
  try {
    const key = await derive(password, salt, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 ** 2 });
    return 'scrypt-v1$' + salt + '$' + key.toString('hex');
  } finally {
    active--;
  }
}

export async function matches(password, stored) {
  const actual = await passwordHash(password, stored?.split('$')[1]);
  return Boolean(stored && stored.length === actual.length && timingSafeEqual(Buffer.from(actual), Buffer.from(stored)));
}
