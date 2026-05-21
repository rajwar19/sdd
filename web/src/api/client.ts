export type Role = 'Author' | 'Approver' | 'Publisher' | 'Auditor';

export interface CurrentUser {
  user: string;
  roles: Role[];
}

export type AnnouncementState =
  | 'Draft'
  | 'Scheduled'
  | 'Live'
  | 'Paused'
  | 'Retracted'
  | 'Expired';

export interface Announcement {
  id: string;
  state: AnnouncementState;
  templateId: string;
  templateVersion: string;
  fields: Record<string, string>;
  regions: string[];
  schedule: { start: string; end: string } | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateMetadata {
  id: string;
  version: string;
  name: string;
  description: string;
}

const headers = { 'content-type': 'application/json' } as const;

export async function apiLogin(username: string): Promise<CurrentUser> {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ username })
  });
  if (!res.ok) {
    const body = await safeJson(res);
    throw new ApiError(res.status, body?.error?.code ?? 'UNKNOWN', body?.error?.message ?? 'login failed');
  }
  return (await res.json()) as CurrentUser;
}

export async function apiLogout(): Promise<void> {
  await fetch('/api/logout', { method: 'POST', credentials: 'include' });
}

export async function apiMe(): Promise<CurrentUser | null> {
  const res = await fetch('/api/me', { credentials: 'include' });
  if (res.status === 401) return null;
  if (!res.ok) throw new ApiError(res.status, 'UNKNOWN', 'me failed');
  return (await res.json()) as CurrentUser;
}

export async function listTemplates(): Promise<TemplateMetadata[]> {
  const res = await fetch('/api/templates', { credentials: 'include' });
  if (!res.ok) throw await toApiError(res);
  const body = (await res.json()) as { templates: TemplateMetadata[] };
  return body.templates;
}

export async function createAnnouncement(templateId: string): Promise<Announcement> {
  const res = await fetch('/api/announcements', {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify({ templateId })
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()) as Announcement;
}

export async function listAnnouncements(state?: AnnouncementState): Promise<Announcement[]> {
  const url = state ? `/api/announcements?state=${encodeURIComponent(state)}` : '/api/announcements';
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) throw await toApiError(res);
  const body = (await res.json()) as { announcements: Announcement[] };
  return body.announcements;
}

export async function getAnnouncement(id: string): Promise<Announcement> {
  const res = await fetch(`/api/announcements/${encodeURIComponent(id)}`, {
    credentials: 'include'
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()) as Announcement;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function toApiError(res: Response): Promise<ApiError> {
  const body = await safeJson(res);
  return new ApiError(
    res.status,
    body?.error?.code ?? 'UNKNOWN',
    body?.error?.message ?? `request failed: ${res.status}`
  );
}

async function safeJson(res: Response): Promise<{ error?: { code?: string; message?: string } } | null> {
  try {
    return (await res.json()) as { error?: { code?: string; message?: string } };
  } catch {
    return null;
  }
}
