'use client';

import { useMemo } from 'react';
import { ControlField } from './ControlField';
import { Button } from './ui/Button';
import { usePatternContext } from '@/context/PatternContext';
import { getPattern } from '@/lib/patterns';
import { formatSpacing } from '@/lib/patterns/spacing';
import { ColorPicker } from './ui/ColorPicker';
import { Toggle } from './ui/Toggle';
import { DEFAULT_BACKGROUND_COLOR, TRANSPARENT_BACKGROUND, isTransparent } from '@/lib/background';
import { TILE_SIZES } from '@/lib/tileSize';

export function ControlsPanel() {
  const { state, setParam, randomize, resetParams, setTileSize, setBackground, toggleLock } =
    usePatternContext();
  const { currentPattern, params, tileSize, backgroundColor, locked } = state;

  const pattern = useMemo(() => getPattern(currentPattern), [currentPattern]);
  const schema = pattern?.params;

  if (!pattern || !schema) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <p className="text-gray-500 dark:text-gray-400">Select a pattern to see controls</p>
      </div>
    );
  }

  const shape = schema.shape as Record<string, any>;
  const customTile = pattern.getTileSize?.(params);
  // The spacing badge shows the drawn value, which depends on the stagger.
  const showsSpacing = currentPattern === 'grid' || currentPattern === 'dots';
  const staggered = currentPattern === 'dots' && params.stagger === true;

  return (
    <div className="flex-1 space-y-6 overflow-y-auto p-6">
      <div>
        <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
          {pattern.name}
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">{pattern.description}</p>
      </div>

      <div className="space-y-4">
        {Object.entries(shape).map(([key, zodType]) => (
          <ControlField
            key={key}
            paramKey={key}
            schema={zodType}
            value={params[key]}
            onChange={setParam}
            locked={locked.includes(key)}
            onToggleLock={toggleLock}
            valueLabel={
              key === 'spacing' && showsSpacing
                ? formatSpacing(Number(params.spacing), tileSize, staggered)
                : undefined
            }
          />
        ))}
      </div>

      {shape.fill &&
        shape.strokeWidth &&
        params.fill === false &&
        Number(params.strokeWidth) === 0 && (
          <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
            The pattern is empty. Turn on Fill, or raise Stroke Width.
          </p>
        )}

      <div className="space-y-4">
        <div className="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-700">
          {customTile ? (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              This pattern sets its own repeat: {Math.round(customTile.width)}×
              {Math.round(customTile.height)}px.
            </p>
          ) : (
            <div>
              <label
                htmlFor="tile-size"
                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Tile Size
              </label>
              <select
                id="tile-size"
                value={tileSize}
                onChange={(e) => setTileSize(Number(e.target.value))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              >
                {TILE_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}×{size}px
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-700">
          <Toggle
            label="Transparent background"
            checked={isTransparent(backgroundColor)}
            onChange={(e) =>
              setBackground(e.target.checked ? TRANSPARENT_BACKGROUND : DEFAULT_BACKGROUND_COLOR)
            }
          />
          {!isTransparent(backgroundColor) && (
            <ColorPicker
              label="Background Color"
              value={backgroundColor}
              onChange={setBackground}
            />
          )}
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" onClick={randomize} className="flex-1">
            Randomize
          </Button>
          <Button variant="ghost" onClick={resetParams} className="flex-1">
            Reset
          </Button>
        </div>

        {locked.length > 0 && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Locked controls stay as they are when you randomize.
          </p>
        )}
      </div>
    </div>
  );
}
