import { Hono } from 'hono';
import { setCookie, deleteCookie } from 'hono/cookie';
import { lookupUser } from './users';
import { signSession } from './session';
import { requireAuth, SESSION_COOKIE } from './middleware';
import { errorEnvelope } from '../http/errors';

const auth = new Hono();

auth.post('/login', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(errorEnvelope('INVALID_PARAM', 'username required', 'username'), 400);
  }
  const username =
    typeof body === 'object' && body !== null && 'username' in body
      ? (body as { username: unknown }).username
      : undefined;
  if (typeof username !== 'string' || username.length === 0) {
    return c.json(errorEnvelope('INVALID_PARAM', 'username required', 'username'), 400);
  }
  const user = lookupUser(username);
  if (!user) {
    return c.json(errorEnvelope('UNAUTHENTICATED', 'unknown user'), 401);
  }
  setCookie(c, SESSION_COOKIE, signSession(user.username), {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/'
  });
  return c.json({ user: user.username, roles: user.roles });
});

auth.post('/logout', (c) => {
  deleteCookie(c, SESSION_COOKIE, { path: '/' });
  return c.body(null, 204);
});

auth.get('/me', requireAuth, (c) => {
  const user = c.get('user');
  return c.json({ user: user.username, roles: user.roles });
});

export default auth;
