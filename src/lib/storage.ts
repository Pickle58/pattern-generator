import { GalleryItem } from '../types/pattern';
import { TRANSPARENT_BACKGROUND } from './background';
import { DEFAULT_TILE_SIZE } from './tileSize';
import { generatePatternSvg, svgToDataUri } from './export';

const GALLERY_KEY = 'pattern-generator-gallery';
export const MAX_GALLERY_ITEMS = 20;
const SETTINGS_KEY = 'pattern-generator-settings';

export interface Settings {
  darkMode: boolean;
  tileSize: number;
  backgroundColor: string;
  showTiled: boolean;
}

export function getGallery(): GalleryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(GALLERY_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveGallery(gallery: GalleryItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GALLERY_KEY, JSON.stringify(gallery));
  } catch (e) {
    console.error('Failed to save gallery:', e);
  }
}

export function addToGallery(item: Omit<GalleryItem, 'id' | 'timestamp'>): GalleryItem {
  const gallery = getGallery();
  const newItem: GalleryItem = {
    ...item,
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : String(Date.now() + Math.random()),
    timestamp: Date.now(),
  };
  const updated = [newItem, ...gallery].slice(0, MAX_GALLERY_ITEMS);
  saveGallery(updated);
  return newItem;
}

export function removeFromGallery(id: string): void {
  saveGallery(getGallery().filter((item) => item.id !== id));
}

export function toggleFavorite(id: string): void {
  saveGallery(
    getGallery().map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item))
  );
}

export function getSettings(): Settings {
  const fallback: Settings = {
    darkMode: false,
    tileSize: DEFAULT_TILE_SIZE,
    backgroundColor: TRANSPARENT_BACKGROUND,
    showTiled: true,
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? { ...fallback, ...JSON.parse(data) } : fallback;
  } catch {
    return fallback;
  }
}

export function saveSettings(settings: Partial<Settings>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...getSettings(), ...settings }));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export function generateThumbnail(
  patternId: string,
  params: Record<string, any>,
  size = 64,
  background = TRANSPARENT_BACKGROUND
): string {
  return svgToDataUri(generatePatternSvg(patternId, params, size, background));
}
