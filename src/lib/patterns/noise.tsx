import { NoiseParams } from '../schemas';

export function renderNoise(params: NoiseParams, tileSize: number): JSX.Element {
  const { scale, octaves, threshold, color1, color2, seed } = params;
  const frequency = scale / tileSize;
  // A zero threshold would divide by zero and blank the filter.
  const safeThreshold = Math.min(1, Math.max(0.05, threshold));

  return (
    <g>
      <defs>
        <filter id="noise-filter" x="0" y="0" width="1" height="1">
          <feTurbulence
            type="fractalNoise"
            baseFrequency={frequency}
            numOctaves={octaves}
            seed={seed}
            stitchTiles="stitch"
          />
          <feColorMatrix
            type="matrix"
            values={`1 0 0 0 0
                     0 1 0 0 0
                     0 0 1 0 0
                     0 0 0 ${1 / safeThreshold} ${-(1 - safeThreshold) / safeThreshold}`}
          />
        </filter>
        <linearGradient id="noise-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={color1} />
          <stop offset="100%" stopColor={color2} />
        </linearGradient>
      </defs>
      <rect
        width={tileSize}
        height={tileSize}
        fill="url(#noise-gradient)"
        filter="url(#noise-filter)"
      />
    </g>
  );
}

export const noiseThumbnail = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <defs>
    <filter id="n">
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="42" stitchTiles="stitch"/>
      <feColorMatrix type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 4 -1.5"/>
    </filter>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="100%" stop-color="#3b82f6"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" fill="url(#g)" filter="url(#n)"/>
</svg>`;