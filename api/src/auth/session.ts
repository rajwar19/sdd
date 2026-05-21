import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Stub session signing. HMAC-SHA256 over the username with a server secret.
 *
 * Cookie value format: `base64url(username).base64url(hmac)`
 *
 * NOT production auth. Seeded usernames, no password, no rotation.
 */

const DEFAULT_SECRET = 'kata-dev-secret-do-not-use-in-prod';

function getSecret(): string {
  return process.env.SESSION_SECRET ?? DEFAULT_SECRET;
}

function b64url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64url');
}

function fromB64url(input: string): Buffer {
  return Buffer.from(input, 'base64url');
}

function hmac(username: string): Buffer {
  return createHmac('sha256', getSecret()).update(username).digest();
}

export function signSession(username: string): string {
  return `${b64url(username)}.${b64url(hmac(username))}`;
}

export function verifySession(cookieValue: string): string | null {
  const parts = cookieValue.split('.');
  if (parts.length !== 2) return null;
  const [encodedUser, encodedSig] = parts as [string, string];
  if (!encodedUser || !encodedSig) return null;

  let username: string;
  let signature: Buffer;
  try {
    username = fromB64url(encodedUser).toString('utf8');
    signature = fromB64url(encodedSig);
  } catch {
    return null;
  }

  const expected = hmac(username);
  if (signature.length !== expected.length) return null;
  if (!timingSafeEqual(signature, expected)) return null;

  return username;
}
