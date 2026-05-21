import { Hono } from 'hono';
import { requireAuth } from '../auth/middleware';
import { listTemplateMetadata } from './registry';

const templates = new Hono();

templates.get('/templates', requireAuth, (c) => {
  return c.json({ templates: listTemplateMetadata() });
});

export default templates;
