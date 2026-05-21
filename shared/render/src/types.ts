/**
 * Types for the shared renderer.
 *
 * Kept intentionally generic for story 1.2 — the renderer accepts any payload
 * shape and a template version string and returns deterministic HTML.
 * Real template payload shapes land in Epic 2.
 */

export interface AnnouncementPayload {
  /** Stable identifier for the announcement. Optional for empty-state render. */
  id?: string;
  /** Template-defined fields, keyed by field name. */
  fields?: Record<string, string>;
}

export type TemplateVersion = `v${number}`;
