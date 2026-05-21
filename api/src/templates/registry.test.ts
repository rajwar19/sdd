import { describe, it, expect } from 'vitest';
import { TEMPLATES, findTemplate, listTemplateMetadata } from './registry';

describe('templates registry', () => {
  it('contains at least two templates with id, version, name, description, schema', () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(2);
    for (const t of TEMPLATES) {
      expect(t.id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(t.version).toMatch(/^v\d+$/);
      expect(t.name.length).toBeGreaterThan(0);
      expect(t.description.length).toBeGreaterThan(0);
      expect(t.schema).toBeDefined();
    }
  });

  it('findTemplate returns the matching definition', () => {
    expect(findTemplate('product-launch')?.name).toBe('Product Launch');
    expect(findTemplate('nope')).toBeUndefined();
  });

  it('listTemplateMetadata omits the schema', () => {
    const meta = listTemplateMetadata();
    for (const m of meta) {
      expect(m).toMatchObject({
        id: expect.any(String),
        version: expect.any(String),
        name: expect.any(String),
        description: expect.any(String)
      });
      expect((m as unknown as Record<string, unknown>).schema).toBeUndefined();
    }
  });

  it('product-launch schema rejects empty headline', () => {
    const t = findTemplate('product-launch')!;
    expect(t.schema.safeParse({ headline: '', body: 'hi' }).success).toBe(false);
    expect(t.schema.safeParse({ headline: 'New thing', body: 'now live' }).success).toBe(true);
  });
});
