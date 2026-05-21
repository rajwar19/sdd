import { describe, it, expect } from 'vitest';
import { renderAnnouncement } from './index';

describe('renderAnnouncement', () => {
  it('returns deterministic empty-state HTML for an empty payload', () => {
    const out = renderAnnouncement({}, 'v0');
    expect(out).toMatchInlineSnapshot(
      `"<div class="bb-empty" data-template-version="v0"></div>"`
    );
  });

  it('is pure — same input yields identical output across calls', () => {
    const a = renderAnnouncement({}, 'v0');
    const b = renderAnnouncement({}, 'v0');
    expect(a).toBe(b);
  });

  it('switches to announcement shape when payload has id + fields', () => {
    const out = renderAnnouncement(
      { id: 'a-1', fields: { title: 'hello' } },
      'v1'
    );
    expect(out).toMatchInlineSnapshot(
      `"<div class="bb-announcement" data-id="a-1" data-template-version="v1"></div>"`
    );
  });

  it('escapes special characters in id', () => {
    const out = renderAnnouncement(
      { id: 'a"><script>', fields: { x: 'y' } },
      'v0'
    );
    expect(out).not.toContain('<script>');
    expect(out).toContain('&quot;');
  });
});
