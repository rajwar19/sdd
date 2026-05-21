import { z } from 'zod';

/**
 * Template registry. Each Template is a Zod schema (AR-8) plus metadata.
 *
 * Validation against the schema enforces NFR-1 (Safety) — author input cannot
 * break Bridge Bar rendering for end users. Used on Publish in Epic 3.
 */

export interface TemplateDefinition {
  id: string;
  version: string;
  name: string;
  description: string;
  schema: z.ZodObject<z.ZodRawShape>;
}

const productLaunchSchema = z.object({
  headline: z.string().min(1).max(80),
  body: z.string().min(1).max(280)
});

const maintenanceWindowSchema = z.object({
  summary: z.string().min(1).max(120),
  expectedImpact: z.string().min(1).max(280)
});

export const TEMPLATES: readonly TemplateDefinition[] = [
  {
    id: 'product-launch',
    version: 'v1',
    name: 'Product Launch',
    description: 'Announce a new product or feature launch with a headline and short body.',
    schema: productLaunchSchema
  },
  {
    id: 'maintenance-window',
    version: 'v1',
    name: 'Maintenance Window',
    description: 'Notify customers of an upcoming maintenance window and impact.',
    schema: maintenanceWindowSchema
  }
];

export function findTemplate(id: string): TemplateDefinition | undefined {
  return TEMPLATES.find((t) => t.id === id);
}

export interface TemplateMetadata {
  id: string;
  version: string;
  name: string;
  description: string;
}

export function listTemplateMetadata(): TemplateMetadata[] {
  return TEMPLATES.map(({ id, version, name, description }) => ({
    id,
    version,
    name,
    description
  }));
}
