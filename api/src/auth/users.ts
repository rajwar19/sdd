/**
 * Seeded synthetic users for the kata. NOT real auth — usernames are
 * accepted verbatim, no password, no hashing.
 *
 * Per NFR-8: synthetic data only.
 */

export type Role = 'Author' | 'Approver' | 'Publisher' | 'Auditor';

export interface SeededUser {
  username: string;
  roles: Role[];
}

export const SEEDED_USERS: Record<string, SeededUser> = {
  maya: { username: 'maya', roles: ['Author'] },
  raj: { username: 'raj', roles: ['Author'] },
  pat: { username: 'pat', roles: ['Approver'] },
  sam: { username: 'sam', roles: ['Publisher'] },
  ali: { username: 'ali', roles: ['Auditor'] },
  admin: { username: 'admin', roles: ['Author', 'Approver', 'Publisher', 'Auditor'] }
};

export function lookupUser(username: string): SeededUser | undefined {
  return SEEDED_USERS[username];
}
