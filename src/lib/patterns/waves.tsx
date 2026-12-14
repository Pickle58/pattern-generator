import { WavesParams } from '../schemas';

export function renderWaves(params: WavesParams, tileSize: number): JSX.Element {
  const { amplitude, frequency, phase, color, layers, strokeWidth } = params;

  const paths: JSX.Element[] = [];

  for (let layer = 0; layer < layers; layer++) {
    // Whole waves per tile: a part wave cannot join at the seam.
    const cycles = Math.max(1, Math.round(frequency * (1 + layer * 0.3)));
    const layerPhase = phase + (layer * 360) / layers;
    const phaseRad = (layerPhase * Math.PI) / 180;
    const layerAmplitude = amplitude * (1 - layer * 0.15);
    const resolution = Math.min(512, 48 * cycles);
    const points: string[] = [];

    for (let i = 0; i <= resolution; i++) {
      const x = (i / resolution) * tileSize;
      const y =
        tileSize / 2 +
        Math.sin((x / tileSize) * cycles * Math.PI * 2 + phaseRad) * layerAmplitude;
      points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
    }

    const wave = `M ${points.join(' L ')}`;

    paths.push(
      <path
        key={`fill-${layer}`}
        d={`${wave} L ${tileSize},${tileSize} L 0,${tileSize} Z`}
        fill={color}
        fillOpacity={0.15 / (layer + 1)}
        stroke="none"
      />,
      <path
        key={`line-${layer}`}
        d={wave}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeOpacity={0.6 / (layer + 1)}
        vectorEffect="non-scaling-stroke"
      />
    );
  }

  return <g>{paths}</g>;
}

export const wavesThumbnail = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" fill="#1e3a8a"/>
  <path d="M 0,32 Q 16,16 32,32 T 64,32 L 64,64 L 0,64 Z" fill="#3b82f6" fill-opacity="0.2"/>
  <path d="M 0,32 Q 16,16 32,32 T 64,32" stroke="#3b82f6" stroke-width="2" fill="none"/>
  <path d="M 0,40 Q 16,28 32,40 T 64,40" stroke="#60a5fa" stroke-width="1.5" fill="none" opacity="0.7"/>
  <path d="M 0,24 Q 16,40 32,24 T 64,24" stroke="#93c5fd" stroke-width="1" fill="none" opacity="0.5"/>
</svg>`;
