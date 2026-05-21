import { Hono } from 'hono';
import { randomUUID } from 'node:crypto';
import { requireAuth, requireRole } from '../auth/middleware';
import { errorEnvelope } from '../http/errors';
import { findTemplate } from '../templates/registry';
import * as store from '../store/announcements';
import type { Announcement, AnnouncementState } from '../domain/types';

const announcements = new Hono();

announcements.get('/announcements', requireAuth, async (c) => {
  const stateParam = c.req.query('state');
  const user = c.get('user');
  const all = await store.loadAll();
  const filtered = all.filter((a) => {
    if (stateParam && a.state !== (stateParam as AnnouncementState)) return false;
    // Authors see only their own Drafts; non-Draft states are public to authenticated users
    // (kept simple for kata — Live Inventory page in Epic 3 will refine this).
    if (a.state === 'Draft' && a.createdBy !== user.username) return false;
    return true;
  });
  return c.json({ announcements: filtered });
});

announcements.post(
  '/announcements',
  requireAuth,
  requireRole('Author'),
  async (c) => {
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json(
        errorEnvelope('INVALID_PARAM', 'templateId required', 'templateId'),
        400
      );
    }
    const templateId =
      typeof body === 'object' && body !== null && 'templateId' in body
        ? (body as { templateId: unknown }).templateId
        : undefined;
    if (typeof templateId !== 'string' || templateId.length === 0) {
      return c.json(
        errorEnvelope('INVALID_PARAM', 'templateId required', 'templateId'),
        400
      );
    }
    const template = findTemplate(templateId);
    if (!template) {
      return c.json(
        errorEnvelope('INVALID_PARAM', `unknown templateId: ${templateId}`, 'templateId'),
        400
      );
    }

    const now = new Date().toISOString();
    const user = c.get('user');
    const draft: Announcement = {
      id: randomUUID(),
      state: 'Draft',
      templateId: template.id,
      templateVersion: template.version,
      fields: {},
      regions: [],
      schedule: null,
      createdBy: user.username,
      createdAt: now,
      updatedAt: now
    };
    await store.insert(draft);
    return c.json(draft, 201);
  }
);

announcements.get('/announcements/:id', requireAuth, async (c) => {
  const id = c.req.param('id');
  const found = await store.getById(id);
  if (!found) {
    return c.json(errorEnvelope('NOT_FOUND', `announcement ${id} not found`), 404);
  }
  return c.json(found);
});

export default announcements;
