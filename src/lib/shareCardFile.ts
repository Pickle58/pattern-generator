import { CARD_HEIGHT, CARD_WIDTH, patternCardSvg } from './cardPicture';
import { svgToPngBlob } from './export';

/** A card picture file for the current pattern settings. */
export async function shareCardFile(
  patternId: string,
  params: Record<string, any>,
  tileSize: number,
  backgroundColor: string
): Promise<File> {
  const svg = patternCardSvg(patternId, params, tileSize, backgroundColor);
  const blob = await svgToPngBlob(svg, CARD_WIDTH, CARD_HEIGHT);
  return new File([blob], `pattern-${patternId}-card.png`, { type: 'image/png' });
}
