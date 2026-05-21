import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext';
import { RequireAuth } from './RequireAuth';

function Protected() {
  return <div>secret</div>;
}

function setup(meStatus: number, meBody?: object) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/me') {
        return new Response(meBody ? JSON.stringify(meBody) : null, {
          status: meStatus,
          headers: meBody ? { 'content-type': 'application/json' } : undefined
        });
      }
      throw new Error(`unexpected fetch: ${url}`);
    })
  );
  return render(
    <MemoryRouter initialEntries={['/drafts']}>
      <AuthProvider>
        <Routes>
          <Route
            path="/drafts"
            element={
              <RequireAuth>
                <Protected />
              </RequireAuth>
            }
          />
          <Route path="/login" element={<div>login page</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('RequireAuth', () => {
  it('redirects to /login when /api/me returns 401', async () => {
    setup(401);
    expect(await screen.findByText('login page')).toBeInTheDocument();
  });

  it('renders children when /api/me returns user', async () => {
    setup(200, { user: 'maya', roles: ['Author'] });
    expect(await screen.findByText('secret')).toBeInTheDocument();
  });
});
