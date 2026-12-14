'use client';

import { useMemo } from 'react';
import { usePatternContext } from '@/context/PatternContext';
import { getPattern } from '@/lib/patterns';
import { isTransparent, normalizeBackground } from '@/lib/background';

export function PatternCanvas({ className = '' }: { className?: string }) {
  const { state } = usePatternContext();
  const { currentPattern, params, tileSize, backgroundColor, showTiled } = state;

  const pattern = useMemo(() => getPattern(currentPattern), [currentPattern]);
  const fallbackSize = showTiled ? tileSize * 3 : tileSize;

  if (!pattern) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800 ${className}`}
        style={{ width: fallbackSize, height: fallbackSize }}
      >
        <p className="text-gray-500 dark:text-gray-400">Pattern not found</p>
      </div>
    );
  }

  const customTile = pattern.getTileSize?.(params);
  const tileWidth = Math.round(customTile?.width ?? tileSize);
  const tileHeight = Math.round(customTile?.height ?? tileSize);
  const view = customTile
    ? showTiled
      ? { width: 384, height: 384 }
      : { width: tileWidth, height: tileHeight }
    : { width: fallbackSize, height: fallbackSize };

  const tile = pattern.render(params, tileSize);
  const backgroundFill = isTransparent(backgroundColor)
    ? null
    : normalizeBackground(backgroundColor);

  return (
    <div className={`flex w-full flex-col items-center ${className}`}>
      <div
        className="checkerboard max-w-full overflow-hidden rounded-xl border border-gray-200 shadow-lg dark:border-gray-700"
        style={{ lineHeight: 0 }}
      >
        <svg
          width={view.width}
          height={view.height}
          viewBox={`0 0 ${view.width} ${view.height}`}
          className="block h-auto max-w-full"
          role="img"
          aria-label={`${pattern.name} pattern preview`}
        >
          {backgroundFill && <rect width={view.width} height={view.height} fill={backgroundFill} />}
          <defs>
            <pattern
              id="seamless-tile"
              width={tileWidth}
              height={tileHeight}
              patternUnits="userSpaceOnUse"
            >
              {tile}
            </pattern>
          </defs>
          <rect width={view.width} height={view.height} fill="url(#seamless-tile)" />
        </svg>
      </div>
      <div className="mt-3 flex items-center justify-center gap-3 text-sm text-gray-500 dark:text-gray-400">
        <span>
          {tileWidth}×{tileHeight}px
        </span>
        <span aria-hidden="true">•</span>
        <span>{showTiled ? (customTile ? 'Tiled' : '3×3 tiled') : 'Single tile'}</span>
      </div>
    </div>
  );
}
