import { describe, it, expect } from 'vitest';
import { signSession, verifySession } from './session';

describe('session signing', () => {
  it('round-trips a username', () => {
    const cookie = signSession('maya');
    expect(verifySession(cookie)).toBe('maya');
  });

  it('rejects a tampered signature', () => {
    const cookie = signSession('maya');
    const tampered = cookie.slice(0, -2) + 'xx';
    expect(verifySession(tampered)).toBeNull();
  });

  it('rejects a swapped username with original signature', () => {
    const cookie = signSession('maya');
    const sig = cookie.split('.')[1]!;
    const fake = `${Buffer.from('admin').toString('base64url')}.${sig}`;
    expect(verifySession(fake)).toBeNull();
  });

  it('rejects malformed cookies', () => {
    expect(verifySession('')).toBeNull();
    expect(verifySession('nodot')).toBeNull();
    expect(verifySession('a.b.c')).toBeNull();
  });
});
