import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AnnouncementNewPage from './AnnouncementNewPage';

const TEMPLATES = [
  { id: 'product-launch', version: 'v1', name: 'Product Launch', description: 'Launch desc.' },
  { id: 'maintenance-window', version: 'v1', name: 'Maintenance Window', description: 'Maint desc.' }
];

function setup() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === '/api/templates') {
        return new Response(JSON.stringify({ templates: TEMPLATES }), {
          headers: { 'content-type': 'application/json' }
        });
      }
      if (url === '/api/announcements' && init?.method === 'POST') {
        const body = JSON.parse(String(init.body)) as { templateId: string };
        return new Response(
          JSON.stringify({
            id: 'new-draft-id',
            state: 'Draft',
            templateId: body.templateId,
            templateVersion: 'v1',
            fields: {},
            regions: [],
            schedule: null,
            createdBy: 'maya',
            createdAt: '2026-05-20T10:00:00.000Z',
            updatedAt: '2026-05-20T10:00:00.000Z'
          }),
          { status: 201, headers: { 'content-type': 'application/json' } }
        );
      }
      throw new Error(`unexpected fetch: ${url} ${init?.method ?? ''}`);
    })
  );
  return render(
    <MemoryRouter initialEntries={['/announcements/new']}>
      <Routes>
        <Route path="/announcements/new" element={<AnnouncementNewPage />} />
        <Route path="/announcements/:id" element={<div>editor for {window.location.pathname}</div>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('AnnouncementNewPage', () => {
  it('lists templates returned by /api/templates', async () => {
    setup();
    expect(await screen.findByRole('heading', { level: 2, name: /product launch/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /maintenance window/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /use this template/i }).length).toBe(2);
  });

  it('POSTs the selected templateId and navigates to the new draft', async () => {
    setup();
    const [firstButton] = await screen.findAllByRole('button', { name: /use this template/i });
    await userEvent.click(firstButton!);
    // Navigation target route renders something; assert by URL location indirectly
    expect(await screen.findByText(/editor for/)).toBeInTheDocument();
  });
});
