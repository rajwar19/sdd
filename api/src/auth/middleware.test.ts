import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import { requireAuth, requireRole } from './middleware';
import authRoutes from './routes';

function buildApp() {
  const app = new Hono();
  app.route('/api', authRoutes);
  app.get('/api/admin-only', requireAuth, requireRole('Publisher'), (c) =>
    c.json({ ok: true })
  );
  return app;
}

async function login(app: Hono, username: string): Promise<string> {
  const res = await app.request('/api/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username })
  });
  const setCookie = res.headers.get('set-cookie') ?? '';
  const part = setCookie.split(',').find((p) => p.trim().startsWith('session='))!;
  return part.split(';')[0]!.trim();
}

describe('requireRole middleware', () => {
  it('allows a user that holds the role', async () => {
    const app = buildApp();
    const cookie = await login(app, 'sam');
    const res = await app.request('/api/admin-only', { headers: { cookie } });
    expect(res.status).toBe(200);
  });

  it('denies a user that lacks the role with 403 envelope', async () => {
    const app = buildApp();
    const cookie = await login(app, 'maya');
    const res = await app.request('/api/admin-only', { headers: { cookie } });
    expect(res.status).toBe(403);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('FORBIDDEN');
  });

  it('returns 401 when no session cookie is present', async () => {
    const app = buildApp();
    const res = await app.request('/api/admin-only');
    expect(res.status).toBe(401);
  });
});
