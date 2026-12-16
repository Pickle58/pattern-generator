import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { CARD_HEIGHT, CARD_WIDTH } from './cardPicture';

/** The picture a chat app shows for a share link. */
export const PREVIEW_IMAGE = 'preview.png';
export const PREVIEW_IMAGE_TYPE = 'image/png';

/** The card size that chat apps ask for. */
export const PREVIEW_IMAGE_WIDTH = CARD_WIDTH;
export const PREVIEW_IMAGE_HEIGHT = CARD_HEIGHT;

/** The name start of the card picture for one pattern. */
const PATTERN_CARD_START = 'preview-';

export function previewImageFile(): string {
  return path.join(process.cwd(), 'public', PREVIEW_IMAGE);
}

/** The card picture for one pattern, such as `preview-waves.png`. */
export function patternCardFile(patternId: string): string {
  return path.join(process.cwd(), 'public', `${PATTERN_CARD_START}${patternId}.png`);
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

/** An address for one picture, with the mark of the picture in it. */
function imageUrl(base: string, name: string, file: string): string {
  return `${base}${name}?v=${previewImageVersion(file)}`;
}

/** The picture address, with the mark of the picture in it. */
export function previewImageUrl(base: string, file: string = previewImageFile()): string {
  return imageUrl(base, PREVIEW_IMAGE, file);
}

/** The picture address for one pattern, with the mark of that picture in it. */
export function patternCardUrl(
  patternId: string,
  base: string,
  file: string = patternCardFile(patternId)
): string {
  return imageUrl(base, `${PATTERN_CARD_START}${patternId}.png`, file);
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
