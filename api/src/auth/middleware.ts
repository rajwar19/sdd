import type { MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import { verifySession } from './session';
import { lookupUser, type Role } from './users';
import { errorEnvelope } from '../http/errors';

export const SESSION_COOKIE = 'session';

export const requireAuth: MiddlewareHandler = async (c, next) => {
  const cookie = getCookie(c, SESSION_COOKIE);
  if (!cookie) {
    return c.json(errorEnvelope('UNAUTHENTICATED', 'login required'), 401);
  }
  const username = verifySession(cookie);
  if (!username) {
    return c.json(errorEnvelope('UNAUTHENTICATED', 'invalid session'), 401);
  }
  const user = lookupUser(username);
  if (!user) {
    return c.json(errorEnvelope('UNAUTHENTICATED', 'unknown user'), 401);
  }
  c.set('user', user);
  await next();
};

export function requireRole(role: Role): MiddlewareHandler {
  return async (c, next) => {
    const user = c.get('user');
    if (!user) {
      return c.json(errorEnvelope('UNAUTHENTICATED', 'login required'), 401);
    }
    if (!user.roles.includes(role)) {
      return c.json(errorEnvelope('FORBIDDEN', `role ${role} required`), 403);
    }
    await next();
  };
}
