import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import app from '../index';

async function setupTempData(): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), 'bban-'));
  process.env.DATA_DIR = dir;
  return dir;
}

async function login(username: string): Promise<string> {
  const res = await app.request('/api/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username })
  });
  const setCookie = res.headers.get('set-cookie') ?? '';
  const part = setCookie.split(',').find((p) => p.trim().startsWith('session='))!;
  return part.split(';')[0]!.trim();
}

let tempDir: string;

beforeEach(async () => {
  tempDir = await setupTempData();
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
  delete process.env.DATA_DIR;
});

describe('GET /api/templates', () => {
  it('requires auth', async () => {
    const res = await app.request('/api/templates');
    expect(res.status).toBe(401);
  });

  it('returns template metadata for authenticated users', async () => {
    const cookie = await login('maya');
    const res = await app.request('/api/templates', { headers: { cookie } });
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      templates: { id: string; name: string; version: string; description: string }[];
    };
    expect(body.templates.length).toBeGreaterThanOrEqual(2);
    expect(body.templates[0]).toHaveProperty('id');
    expect(body.templates[0]).not.toHaveProperty('schema');
  });
});

describe('POST /api/announcements', () => {
  it('requires auth', async () => {
    const res = await app.request('/api/announcements', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ templateId: 'product-launch' })
    });
    expect(res.status).toBe(401);
  });

  it('requires Author role', async () => {
    const cookie = await login('ali'); // Auditor only
    const res = await app.request('/api/announcements', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ templateId: 'product-launch' })
    });
    expect(res.status).toBe(403);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('FORBIDDEN');
  });

  it('creates a Draft for a valid templateId', async () => {
    const cookie = await login('maya');
    const res = await app.request('/api/announcements', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ templateId: 'product-launch' })
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as {
      id: string;
      state: string;
      templateId: string;
      templateVersion: string;
      createdBy: string;
      fields: Record<string, string>;
      regions: string[];
      schedule: null;
    };
    expect(body.state).toBe('Draft');
    expect(body.templateId).toBe('product-launch');
    expect(body.templateVersion).toBe('v1');
    expect(body.createdBy).toBe('maya');
    expect(body.fields).toEqual({});
    expect(body.regions).toEqual([]);
    expect(body.schedule).toBeNull();
    expect(body.id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('rejects unknown templateId with 400 envelope', async () => {
    const cookie = await login('maya');
    const res = await app.request('/api/announcements', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ templateId: 'no-such-template' })
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: { code: string; field?: string } };
    expect(body.error.code).toBe('INVALID_PARAM');
    expect(body.error.field).toBe('templateId');
  });

  it('rejects missing templateId with 400 envelope', async () => {
    const cookie = await login('maya');
    const res = await app.request('/api/announcements', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({})
    });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/announcements', () => {
  it('lists only the caller’s Drafts', async () => {
    const mayaCookie = await login('maya');
    const adminCookie = await login('admin');

    await app.request('/api/announcements', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: mayaCookie },
      body: JSON.stringify({ templateId: 'product-launch' })
    });
    await app.request('/api/announcements', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: adminCookie },
      body: JSON.stringify({ templateId: 'maintenance-window' })
    });

    const res = await app.request('/api/announcements?state=Draft', {
      headers: { cookie: mayaCookie }
    });
    const body = (await res.json()) as { announcements: { createdBy: string }[] };
    expect(body.announcements.length).toBe(1);
    expect(body.announcements[0]!.createdBy).toBe('maya');
  });
});

describe('GET /api/announcements/:id', () => {
  it('returns the announcement by id', async () => {
    const cookie = await login('maya');
    const created = await app.request('/api/announcements', {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ templateId: 'product-launch' })
    });
    const draft = (await created.json()) as { id: string };

    const res = await app.request(`/api/announcements/${draft.id}`, { headers: { cookie } });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { id: string };
    expect(body.id).toBe(draft.id);
  });

  it('returns 404 envelope for unknown id', async () => {
    const cookie = await login('maya');
    const res = await app.request('/api/announcements/no-such-id', { headers: { cookie } });
    expect(res.status).toBe(404);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('NOT_FOUND');
  });
});
