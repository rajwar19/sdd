import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './LoginPage';
import { AuthProvider } from '../auth/AuthContext';

function renderWithAuth(initialEntries = ['/login']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/drafts" element={<div>Drafts landing</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('LoginPage', () => {
  it('POSTs username to /api/login and navigates to /drafts on success', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/me') {
        return new Response(null, { status: 401 });
      }
      if (url === '/api/login' && init?.method === 'POST') {
        return new Response(JSON.stringify({ user: 'maya', roles: ['Author'] }), {
          status: 200,
          headers: { 'content-type': 'application/json' }
        });
      }
      throw new Error(`unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithAuth();

    const input = await screen.findByLabelText(/username/i);
    await userEvent.type(input, 'maya');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Drafts landing')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/login',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('shows an error message when login returns 401', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/me') return new Response(null, { status: 401 });
      if (url === '/api/login') {
        return new Response(
          JSON.stringify({ error: { code: 'UNAUTHENTICATED', message: 'unknown user' } }),
          { status: 401, headers: { 'content-type': 'application/json' } }
        );
      }
      throw new Error('unexpected fetch');
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithAuth();

    await userEvent.type(await screen.findByLabelText(/username/i), 'nobody');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/unknown user/i);
    });
  });
});
