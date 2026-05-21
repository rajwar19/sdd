import { describe, it, expect } from 'vitest';
import app from '../index';

async function jsonPost(path: string, body: unknown, cookie?: string) {
  return app.request(path, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {})
    },
    body: JSON.stringify(body)
  });
}

async function get(path: string, cookie?: string) {
  return app.request(path, {
    headers: cookie ? { cookie } : {}
  });
}

function extractSessionCookie(res: Response): string {
  const setCookie = res.headers.get('set-cookie');
  if (!setCookie) throw new Error('no set-cookie header');
  const sessionPart = setCookie.split(',').find((p) => p.trim().startsWith('session='));
  if (!sessionPart) throw new Error('no session cookie in set-cookie');
  return sessionPart.split(';')[0]!.trim();
}

describe('auth routes', () => {
  it('POST /api/login with a seeded username returns user+roles and sets a cookie', async () => {
    const res = await jsonPost('/api/login', { username: 'maya' });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { user: string; roles: string[] };
    expect(body.user).toBe('maya');
    expect(body.roles).toEqual(['Author']);

    const cookie = res.headers.get('set-cookie') ?? '';
    expect(cookie).toContain('session=');
    expect(cookie).toContain('HttpOnly');
    expect(cookie.toLowerCase()).toContain('samesite=lax');
  });

  it('POST /api/login with unknown user returns 401 envelope', async () => {
    const res = await jsonPost('/api/login', { username: 'nobody' });
    expect(res.status).toBe(401);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('UNAUTHENTICATED');
  });

  it('POST /api/login without username returns 400 envelope', async () => {
    const res = await jsonPost('/api/login', {});
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: { code: string; field?: string } };
    expect(body.error.code).toBe('INVALID_PARAM');
    expect(body.error.field).toBe('username');
  });

  it('GET /api/me without cookie returns 401 envelope', async () => {
    const res = await get('/api/me');
    expect(res.status).toBe(401);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('UNAUTHENTICATED');
  });

  it('GET /api/me with a valid cookie returns the user', async () => {
    const login = await jsonPost('/api/login', { username: 'admin' });
    const cookie = extractSessionCookie(login);
    const res = await get('/api/me', cookie);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { user: string; roles: string[] };
    expect(body.user).toBe('admin');
    expect(body.roles).toContain('Author');
    expect(body.roles).toContain('Publisher');
  });

  it('GET /api/me with a tampered cookie returns 401', async () => {
    const login = await jsonPost('/api/login', { username: 'maya' });
    const cookie = extractSessionCookie(login);
    const tampered = cookie.slice(0, -2) + 'xx';
    const res = await get('/api/me', tampered);
    expect(res.status).toBe(401);
  });

  it('POST /api/logout returns 204 and clears the cookie', async () => {
    const res = await jsonPost('/api/logout', {});
    expect(res.status).toBe(204);
    const setCookie = res.headers.get('set-cookie') ?? '';
    expect(setCookie).toMatch(/session=;/);
  });
});
