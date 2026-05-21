import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import authRoutes from './auth/routes';
import templateRoutes from './templates/routes';
import announcementRoutes from './announcements/routes';

const app = new Hono();

app.get('/api/health', (c) => c.json({ ok: true }));
app.route('/api', authRoutes);
app.route('/api', templateRoutes);
app.route('/api', announcementRoutes);

const port = Number(process.env.PORT ?? 8787);

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  serve({ fetch: app.fetch, port }, (info) => {
    // eslint-disable-next-line no-console
    console.log(`api listening on http://localhost:${info.port}`);
  });
}

export default app;
