import { HexagonsParams } from '../schemas';
import { hexTile } from './hexGeometry';
import { TileDimensions } from '../../types/pattern';

export function hexagonsTileSize(params: HexagonsParams): TileDimensions {
  const { width, height } = hexTile(params.size, params.gap);
  return { width, height };
}

export function renderHexagons(params: HexagonsParams): JSX.Element {
  const { size, strokeWidth, fill, color, gap } = params;

  const { d } = hexTile(size, gap);

  return (
    <path
      d={d}
      fill={fill ? color : 'none'}
      stroke={color}
      strokeWidth={strokeWidth}
      vectorEffect="non-scaling-stroke"
    />
  );
}

export const hexagonsThumbnail = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" fill="#1e3a8a"/>
  <path d="M 32,4 L 46,16 L 46,40 L 32,52 L 18,40 L 18,16 Z" stroke="#3b82f6" stroke-width="2" fill="none"/>
  <path d="M 32,4 L 46,16 L 46,40 L 32,52 L 18,40 L 18,16 Z" stroke="#3b82f6" stroke-width="2" fill="none" transform="translate(24, 0)"/>
  <path d="M 32,4 L 46,16 L 46,40 L 32,52 L 18,40 L 18,16 Z" stroke="#3b82f6" stroke-width="2" fill="none" transform="translate(12, 27.7)"/>
</svg>`;
