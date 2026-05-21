import type { Role, SeededUser } from '../auth/users';

declare module 'hono' {
  interface ContextVariableMap {
    user: SeededUser;
  }
}

export type { Role, SeededUser };
