import test from 'node:test';
import assert from 'node:assert/strict';

import { snapSpacing } from '../src/lib/patterns/spacing';
import { dotPositions } from '../src/lib/patterns/dots';
import { hexTile } from '../src/lib/patterns/hexGeometry';
import { generatePatternBody } from '../src/lib/export';

const EPS = 1e-6;

type DotParams = Parameters<typeof dotPositions>[0];
type Dot = { cx: number; cy: number };

function dotParams(overrides: Partial<DotParams>): DotParams {
  return {
    radius: 8,
    spacing: 32,
    offsetX: 0,
    offsetY: 0,
    color: '#3b82f6',
    stagger: false,
    ...overrides,
  };
}

function covered(x: number, y: number, dots: Dot[], radius: number): boolean {
  return dots.some((d) => (x - d.cx) ** 2 + (y - d.cy) ** 2 <= radius * radius + EPS);
}

/** Edge points, corner points and a coarse grid across the tile. */
function samplePoints(tile: number, radius: number): Array<[number, number]> {
  const values = new Set<number>([0, 1, tile / 2, tile - 1, tile]);
  for (const v of [radius - 1, radius, radius + 1, tile - radius - 1, tile - radius]) {
    if (v > 0 && v < tile) values.add(v);
  }
  for (let v = 4; v < tile; v += 12) values.add(v);

  const points: Array<[number, number]> = [];
  for (const x of values) {
    for (const y of values) {
      points.push([x, y]);
    }
  }
  return points;
}

/**
 * The tile must hold the whole picture, not a part of it.
 * The neighbour tiles hold the same dots, so a point must look the same
 * whether we look at this tile alone or at this tile and its neighbours.
 */
function assertNoPartDots(overrides: Partial<DotParams>, tile: number, label: string): void {
  const params = dotParams(overrides);
  const dots = dotPositions(params, tile);

  const withNeighbours: Dot[] = [];
  for (const dx of [-tile, 0, tile]) {
    for (const dy of [-tile, 0, tile]) {
      for (const dot of dots) {
        withNeighbours.push({ cx: dot.cx + dx, cy: dot.cy + dy });
      }
    }
  }

  for (const [x, y] of samplePoints(tile, params.radius)) {
    const here = covered(x, y, dots, params.radius);
    const repeat = covered(x, y, withNeighbours, params.radius);
    assert.equal(here, repeat, `${label}: the point ${x},${y} looks different in the repeat`);
  }
}

test('grid spacing divides the tile', () => {
  for (const tile of [64, 128, 256, 512]) {
    for (let spacing = 4; spacing <= 128; spacing++) {
      const step = snapSpacing(spacing, tile);
      const count = tile / step;
      assert.ok(step > 0, `tile ${tile}, spacing ${spacing}: step must be positive`);
      assert.ok(step <= tile, `tile ${tile}, spacing ${spacing}: step is larger than the tile`);
      assert.ok(
        Math.abs(count - Math.round(count)) < 1e-9,
        `tile ${tile}, spacing ${spacing}: ${count} steps do not fit`
      );
    }
  }
});

test('grid lines land on the tile edges', () => {
  for (const tile of [64, 128, 256]) {
    for (const spacing of [4, 12, 30, 42, 128]) {
      const body = generatePatternBody(
        'grid',
        { spacing, strokeWidth: 1, color: '#3b82f6', showHorizontal: true, showVertical: true },
        tile
      );
      const step = snapSpacing(spacing, tile);
      const ys = [...body.matchAll(/y1="([\d.]+)"/g)].map((m) => Number(m[1]));
      const xs = [...body.matchAll(/x1="([\d.]+)"/g)].map((m) => Number(m[1]));

      for (const value of [...ys, ...xs]) {
        assert.ok(value >= -1e-6 && value <= tile + 1e-6, `${value} is outside the tile`);
        assert.ok(
          Math.abs(value / step - Math.round(value / step)) < 1e-3,
          `${value} is not a multiple of the ${step} step`
        );
      }
      assert.ok(
        ys.some((y) => Math.abs(y - tile) < 1e-3),
        `tile ${tile}, spacing ${spacing}: no line on the tile edge`
      );
    }
  }
});

test('dots have no part dots at the tile edges', () => {
  const cases: Array<[string, Partial<DotParams>, number]> = [
    ['default', {}, 128],
    ['small tile', {}, 64],
    ['large tile', {}, 256],
    ['large radius', { radius: 40 }, 128],
    ['radius equal to the tile', { radius: 64 }, 64],
    ['offset', { offsetX: 5, offsetY: 17 }, 128],
    ['offset with large radius', { radius: 40, offsetX: 5, offsetY: 17 }, 128],
    ['stagger', { stagger: true }, 128],
    ['stagger with offset', { stagger: true, offsetX: 9, offsetY: 3 }, 128],
    ['stagger with a spacing that does not divide', { stagger: true, spacing: 42 }, 128],
    ['spacing that does not divide', { spacing: 30 }, 128],
    ['spacing that does not divide, small tile', { spacing: 42 }, 64],
    ['dense grid', { spacing: 8 }, 64],
  ];

  for (const [label, overrides, tile] of cases) {
    assertNoPartDots(overrides, tile, label);
  }
});

/**
 * A stagger shifts every other row by half a step. The tile must hold whole
 * row pairs, or the last row and the first row of the next tile have the same
 * shift and two rows line up at the seam.
 */
test('stagger rows alternate at the seam', () => {
  for (const tile of [64, 128, 256]) {
    for (let spacing = 8; spacing <= 128; spacing++) {
      const step = snapSpacing(spacing, tile, true);
      const count = Math.round(tile / step);
      assert.equal(count % 2, 0, `tile ${tile}, spacing ${spacing}: ${count} rows do not pair up`);

      const dots = dotPositions(dotParams({ stagger: true, spacing, radius: 2 }), tile);
      const shifts: number[] = [];

      for (let row = 0; row < count; row++) {
        const cy = row * step;
        const dot = dots.find((d) => Math.abs(d.cy - cy) < EPS);
        assert.ok(dot, `tile ${tile}, spacing ${spacing}: row ${row} has no dot`);
        shifts.push(((dot.cx % step) + step) % step);
      }

      for (let row = 0; row < count; row++) {
        const next = (row + 1) % count;
        assert.ok(
          Math.abs(shifts[row] - shifts[next]) > EPS,
          `tile ${tile}, spacing ${spacing}: rows ${row} and ${next} line up`
        );
      }
    }
  }
});

/** Split a hexagon path into its shapes, each a list of corner points. */
function hexagonShapes(d: string): Array<Array<[number, number]>> {
  return d
    .split('M')
    .filter(Boolean)
    .map((shape) =>
      [...shape.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map(
        (m) => [Number(m[1]), Number(m[2])] as [number, number]
      )
    );
}

/**
 * The hexagons keep the picked size, and every shape that crosses a tile edge
 * also shows on the other side, so the repeat has no part shapes.
 */
test('hexagons have the picked size and no part shapes at the edges', () => {
  for (const size of [8, 28, 64, 128]) {
    for (const gap of [0, 2, 16]) {
      const { width, height, d } = hexTile(size, gap);
      const shapes = hexagonShapes(d);
      const label = `size ${size}, gap ${gap}`;
      assert.ok(shapes.length > 0, `${label}: no hexagons`);

      const centres = shapes.map((points) => ({
        x: points.reduce((sum, p) => sum + p[0], 0) / points.length,
        y: points.reduce((sum, p) => sum + p[1], 0) / points.length,
      }));
      const hasCopy = (x: number, y: number) =>
        centres.some((c) => Math.abs(c.x - x) < 0.3 && Math.abs(c.y - y) < 0.3);

      shapes.forEach((points, index) => {
        const centre = centres[index];

        for (const [x, y] of points) {
          const distance = Math.hypot(x - centre.x, y - centre.y);
          assert.ok(
            Math.abs(distance - size) < 0.2,
            `${label}: a corner sits ${distance} from the middle, not ${size}`
          );
        }

        if (centre.x - size < -0.3)
          assert.ok(
            hasCopy(centre.x + width, centre.y),
            `${label}: the left edge has no copy of the hexagon at ${centre.x},${centre.y}`
          );
        if (centre.x + size > width + 0.3)
          assert.ok(
            hasCopy(centre.x - width, centre.y),
            `${label}: the right edge has no copy of the hexagon at ${centre.x},${centre.y}`
          );
        if (centre.y - size < -0.3)
          assert.ok(
            hasCopy(centre.x, centre.y + height),
            `${label}: the top edge has no copy of the hexagon at ${centre.x},${centre.y}`
          );
        if (centre.y + size > height + 0.3)
          assert.ok(
            hasCopy(centre.x, centre.y - height),
            `${label}: the bottom edge has no copy of the hexagon at ${centre.x},${centre.y}`
          );
      });
    }
  }
});

/**
 * The noise texture repeats because of its filter settings. Node cannot draw
 * the filter, so the test guards the settings that make it stitch.
 */
test('noise keeps the settings that make it repeat', () => {
  const params = {
    scale: 2,
    octaves: 3,
    threshold: 0.5,
    color1: '#1e3a8a',
    color2: '#3b82f6',
    seed: 42,
  };

  for (const tile of [64, 128, 512]) {
    const body = generatePatternBody('noise', params, tile);

    assert.match(body, /stitchTiles="stitch"/, `tile ${tile}: the noise must stitch`);
    assert.match(
      body,
      /filter id="noise-filter" x="0" y="0" width="1" height="1"/,
      `tile ${tile}: the filter must cover the whole tile`
    );
    assert.ok(
      body.includes(`<rect width="${tile}" height="${tile}"`),
      `tile ${tile}: the noise must fill the tile`
    );
    assert.ok(
      body.includes(`baseFrequency="${2 / tile}"`),
      `tile ${tile}: the noise must scale with the tile size`
    );
  }

  // A threshold of zero would divide by zero and blank the texture.
  const body = generatePatternBody('noise', { ...params, threshold: 0 }, 128);
  assert.ok(!body.includes('Infinity'), 'a zero threshold makes an endless value');
  assert.ok(!body.includes('NaN'), 'a zero threshold makes a bad value');
});

test('waves join at the seam', () => {
  for (const tile of [64, 128, 256]) {
    for (const frequency of [1, 2, 5, 8]) {
      for (const phase of [0, 45, 359]) {
        for (const layers of [1, 3, 5]) {
          const body = generatePatternBody(
            'waves',
            { amplitude: 20, frequency, phase, color: '#3b82f6', layers, strokeWidth: 1.5 },
            tile
          );
          const paths = [...body.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
          assert.ok(paths.length > 0, 'waves must draw something');

          for (const d of paths) {
            const points = [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [
              Number(m[1]),
              Number(m[2]),
            ]);
            const start = points[0];
            const end = points.find(([x]) => Math.abs(x - tile) < 0.02);

            assert.ok(end, `tile ${tile}, frequency ${frequency}: the wave stops short`);
            assert.ok(
              Math.abs(start[0]) < 0.02,
              `tile ${tile}, frequency ${frequency}: the wave starts off the tile`
            );
            assert.ok(
              Math.abs(start[1] - end[1]) < 0.02,
              `tile ${tile}, frequency ${frequency}, phase ${phase}: start ${start[1]} and end ${end[1]} differ`
            );
          }
        }
      }
    }
  }
});
