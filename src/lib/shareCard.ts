import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/** The picture a chat app shows for a share link. */
export const PREVIEW_IMAGE = 'preview.png';
export const PREVIEW_IMAGE_TYPE = 'image/png';

/** The card size that chat apps ask for. */
export const PREVIEW_IMAGE_WIDTH = 1200;
export const PREVIEW_IMAGE_HEIGHT = 630;

export function previewImageFile(): string {
  return path.join(process.cwd(), 'public', PREVIEW_IMAGE);
}

/**
 * A short mark of the picture's bytes.
 *
 * A new picture gives a new mark, so its address changes, and a chat app
 * fetches it instead of showing the card it kept before.
 */
export function previewImageVersion(file: string = previewImageFile()): string {
  return createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);
}

/** The picture address, with the mark of the picture in it. */
export function previewImageUrl(base: string, file: string = previewImageFile()): string {
  return `${base}${PREVIEW_IMAGE}?v=${previewImageVersion(file)}`;
}

/**
 * The width and height written in the header of a PNG file.
 *
 * A PNG starts with a fixed mark, then the size of the picture. Reading those
 * bytes keeps the test free of an image library.
 */
export function readPngSize(file: string = previewImageFile()): { width: number; height: number } {
  const bytes = readFileSync(file);
  const mark = bytes.subarray(0, 8).toString('hex');
  if (mark !== '89504e470d0a1a0a' || bytes.length < 24) {
    throw new Error(`${file} is not a PNG file`);
  }
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}
