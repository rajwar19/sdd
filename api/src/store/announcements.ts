import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { Announcement } from '../domain/types';

/**
 * Minimal file-backed store for announcements.
 *
 * - Atomic write: write to `.tmp` then `fs.rename`.
 * - Missing file → empty array.
 * - `dataDir` configurable for tests via `DATA_DIR` env var.
 *
 * Inlined here because story 1.3 was skipped; intentionally minimal —
 * Epic 3's `transition()` chokepoint will use the same module.
 */

function dataDir(): string {
  return process.env.DATA_DIR ?? path.join(process.cwd(), 'data');
}

function filePath(): string {
  return path.join(dataDir(), 'announcements.json');
}

export async function loadAll(): Promise<Announcement[]> {
  try {
    const raw = await fs.readFile(filePath(), 'utf8');
    return JSON.parse(raw) as Announcement[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw err;
  }
}

export async function getById(id: string): Promise<Announcement | undefined> {
  const all = await loadAll();
  return all.find((a) => a.id === id);
}

export async function saveAll(items: Announcement[]): Promise<void> {
  const dir = dataDir();
  await fs.mkdir(dir, { recursive: true });
  const final = filePath();
  const tmp = `${final}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(items, null, 2), 'utf8');
  await fs.rename(tmp, final);
}

export async function insert(announcement: Announcement): Promise<void> {
  const all = await loadAll();
  all.push(announcement);
  await saveAll(all);
}
