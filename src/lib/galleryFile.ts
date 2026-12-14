import { GalleryItem, PatternId } from '../types/pattern';
import { patterns, sanitizeParams } from './patterns';
import { normalizeBackground } from './background';
import { normalizeTileSize } from './tileSize';
import { MAX_GALLERY_ITEMS } from './storage';

export const GALLERY_FILE_VERSION = 1;

/** A saved pattern without its picture: the picture is made again on import. */
export type GalleryEntry = Omit<GalleryItem, 'thumbnail'>;

export interface GalleryFile {
  version: number;
  exportedAt: string;
  items: GalleryEntry[];
}

export interface GalleryImport {
  items: GalleryEntry[];
  skipped: number;
  error?: string;
}

/** The text of the file people download to back up the gallery. */
export function buildGalleryFile(items: GalleryItem[], exportedAt: Date = new Date()): string {
  const file: GalleryFile = {
    version: GALLERY_FILE_VERSION,
    exportedAt: exportedAt.toISOString(),
    items: items.map((item) => ({
      id: item.id,
      patternId: item.patternId,
      params: item.params,
      backgroundColor: normalizeBackground(item.backgroundColor),
      tileSize: normalizeTileSize(item.tileSize),
      timestamp: item.timestamp,
      favorite: item.favorite,
    })),
  };
  return JSON.stringify(file, null, 2);
}

/**
 * Read a gallery file. A file comes from someone else, so each entry is
 * checked: an unknown pattern or a bad shape is skipped, and every setting
 * goes through the pattern schema, which falls back to the default value.
 */
export function parseGalleryFile(text: string, now: number = Date.now()): GalleryImport {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { items: [], skipped: 0, error: 'The file is not valid JSON.' };
  }

  const isObject = data !== null && typeof data === 'object' && !Array.isArray(data);
  const record = isObject ? (data as Record<string, unknown>) : null;

  if (record && typeof record.version === 'number' && record.version > GALLERY_FILE_VERSION) {
    return { items: [], skipped: 0, error: 'The file comes from a newer version of this app.' };
  }

  const list = Array.isArray(data)
    ? data
    : record && Array.isArray(record.items)
      ? record.items
      : null;

  if (!list) {
    return { items: [], skipped: 0, error: 'The file does not hold a list of patterns.' };
  }

  const items: GalleryEntry[] = [];
  let skipped = 0;

  for (const raw of list) {
    if (items.length >= MAX_GALLERY_ITEMS) {
      skipped++;
      continue;
    }
    const entry = readEntry(raw, now);
    if (entry) items.push(entry);
    else skipped++;
  }

  return { items, skipped };
}

function readEntry(raw: unknown, now: number): GalleryEntry | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const value = raw as Record<string, unknown>;
  const { id, patternId, params, timestamp } = value;

  if (typeof id !== 'string' || id === '') return null;
  if (typeof patternId !== 'string' || !(patternId in patterns)) return null;
  if (!params || typeof params !== 'object' || Array.isArray(params)) return null;

  return {
    id,
    patternId: patternId as PatternId,
    params: sanitizeParams(patternId, params),
    backgroundColor: normalizeBackground(value.backgroundColor),
    // A file from before the tile size was saved gets the default size.
    tileSize: normalizeTileSize(value.tileSize),
    timestamp: typeof timestamp === 'number' && Number.isFinite(timestamp) ? timestamp : now,
    favorite: value.favorite === true,
  };
}

/**
 * Add imported patterns after the saved ones. A pattern with the same id is
 * already here, and the gallery keeps its size limit.
 */
export function mergeGallery<T extends { id: string }>(
  existing: T[],
  incoming: T[]
): { items: T[]; added: number } {
  const ids = new Set(existing.map((item) => item.id));
  const fresh = incoming.filter((item) => !ids.has(item.id));
  const items = [...existing, ...fresh].slice(0, MAX_GALLERY_ITEMS);
  return { items, added: Math.max(0, items.length - existing.length) };
}
