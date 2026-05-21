import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DraftsPage from './DraftsPage';

function mockFetch(handlers: Record<string, () => Response>) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      const key = Object.keys(handlers).find((k) => url.startsWith(k));
      if (!key) throw new Error(`unexpected fetch: ${url}`);
      return handlers[key]!();
    })
  );
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('DraftsPage', () => {
  it('renders the Drafts heading and empty-state copy when no drafts exist', async () => {
    mockFetch({
      '/api/announcements?state=Draft': () =>
        new Response(JSON.stringify({ announcements: [] }), {
          headers: { 'content-type': 'application/json' }
        }),
      '/api/templates': () =>
        new Response(JSON.stringify({ templates: [] }), {
          headers: { 'content-type': 'application/json' }
        })
    });
    render(
      <MemoryRouter>
        <DraftsPage />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1, name: /drafts/i })).toBeInTheDocument();
    expect(await screen.findByText(/no drafts yet/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /new announcement/i })).toBeEnabled();
  });

  it('renders existing Drafts when the API returns them', async () => {
    mockFetch({
      '/api/announcements?state=Draft': () =>
        new Response(
          JSON.stringify({
            announcements: [
              {
                id: 'abc-123',
                state: 'Draft',
                templateId: 'product-launch',
                templateVersion: 'v1',
                fields: {},
                regions: [],
                schedule: null,
                createdBy: 'maya',
                createdAt: '2026-05-20T10:00:00.000Z',
                updatedAt: '2026-05-20T10:00:00.000Z'
              }
            ]
          }),
          { headers: { 'content-type': 'application/json' } }
        ),
      '/api/templates': () =>
        new Response(
          JSON.stringify({
            templates: [
              { id: 'product-launch', version: 'v1', name: 'Product Launch', description: 'd' }
            ]
          }),
          { headers: { 'content-type': 'application/json' } }
        )
    });
    render(
      <MemoryRouter>
        <DraftsPage />
      </MemoryRouter>
    );
    expect(await screen.findByRole('link', { name: /product launch/i })).toBeInTheDocument();
    expect(screen.getByText('abc-123', { exact: false })).toBeInTheDocument();
  });
});
