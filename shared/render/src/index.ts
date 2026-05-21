import type { AnnouncementPayload, TemplateVersion } from './types';

export type { AnnouncementPayload, TemplateVersion } from './types';

/**
 * Escape a string for safe insertion into HTML text/attribute context.
 * Pure: no I/O, no global state.
 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Render an announcement payload to a deterministic HTML string.
 *
 * This is the single render path shared by the SPA Preview and the Hono
 * `/bridge-bar` route. Pure function: same input → same output.
 *
 * Story 1.2 ships the empty-state path. Real template rendering lands
 * in Epic 2 (FR-5) by branching on `templateVersion` and payload shape.
 */
export function renderAnnouncement(
  payload: AnnouncementPayload,
  templateVersion: TemplateVersion
): string {
  const version = escapeHtml(templateVersion);
  const hasContent = Boolean(
    payload.id && payload.fields && Object.keys(payload.fields).length > 0
  );

  if (!hasContent) {
    return `<div class="bb-empty" data-template-version="${version}"></div>`;
  }

  const id = escapeHtml(payload.id ?? '');
  return `<div class="bb-announcement" data-id="${id}" data-template-version="${version}"></div>`;
}
