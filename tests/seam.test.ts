import test from 'node:test';
import assert from 'node:assert/strict';

import { snapSpacing } from '../src/lib/patterns/spacing';
import { dotPositions } from '../src/lib/patterns/dots';
import { hexTile } from '../src/lib/patterns/hexGeometry';
import { stripeBands } from '../src/lib/patterns/stripes';
import { brickRects } from '../src/lib/patterns/bricks';
import { cellValue, truchetArcs } from '../src/lib/patterns/truchet';
import { confettiDots } from '../src/lib/patterns/confetti';
import { seededRandom } from '../src/lib/random';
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

type Band = { x: number; width: number };

/** The stripe bands as drawn, in the frame rotated about the tile centre. */
function bandsFromBody(body: string): Band[] {
  return [...body.matchAll(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)"/g)].map((m) => ({
    x: Number(m[1]),
    width: Number(m[3]),
  }));
}

/** The repeat the drawn bands follow: where the first band starts and how far apart they are. */
function bandRule(bands: Band[]): { first: number; period: number; width: number } {
  return {
    first: bands[0].x,
    period: bands.length > 1 ? bands[1].x - bands[0].x : 0,
    width: bands[0].width,
  };
}

/**
 * Is this page point inside a stripe? The bands are vertical in the rotated
 * frame, and they repeat for ever, so a point one tile away must give the same
 * answer as the point itself.
 */
function inBand(
  x: number,
  y: number,
  tile: number,
  angle: number,
  rule: { first: number; period: number; width: number }
): boolean {
  const centre = tile / 2;
  const rad = (angle * Math.PI) / 180;
  const xr = centre + (x - centre) * Math.cos(rad) + (y - centre) * Math.sin(rad);
  if (rule.period <= 0) return true;
  const offset = (((xr - rule.first) % rule.period) + rule.period) % rule.period;
  // A point on a band edge can land just under the period, so snap it to zero.
  const snapped = offset > rule.period - 1e-6 ? 0 : offset;
  return snapped <= rule.width + 1e-6;
}

test('truchet arcs meet at the cell edges and stay in the tile', () => {
  const key = (x: number, y: number) => `${x.toFixed(2)}:${y.toFixed(2)}`;
  const inTile = (v: number, tile: number) => v >= -0.02 && v <= tile + 0.02;

  for (const tile of [64, 128, 256]) {
    for (const cellSize of [8, 32, 64]) {
      const params = { cellSize, strokeWidth: 2, color: '#3b82f6', seed: 7 };
      const pitch = snapSpacing(cellSize, tile, false);
      const count = Math.round(tile / pitch);
      const arcs = truchetArcs(params, tile);
      const label = `tile ${tile}, cell ${cellSize}`;
      const half = pitch / 2;
      const onHalfStep = (v: number) => Math.abs(v / half - Math.round(v / half)) < 0.02;
      const ends = new Set<string>();

      // The cells must fill the tile, with two arcs each.
      assert.ok(Math.abs(count * pitch - tile) < EPS, `${label}: the cells do not fit the tile`);
      assert.equal(arcs.length, count * count * 2, `${label}: two arcs per cell`);

      for (const arc of arcs) {
        assert.ok(Math.abs(arc.r - half) < EPS, `${label}: an arc is not a quarter of its cell`);
        // The centre must be a cell corner, or the arc reaches into a neighbour.
        for (const v of [arc.cx, arc.cy]) {
          assert.ok(
            Math.abs(v / pitch - Math.round(v / pitch)) < 0.02,
            `${label}: an arc centre is not on a cell corner`
          );
        }

        for (const [x, y] of [
          [arc.x1, arc.y1],
          [arc.x2, arc.y2],
        ]) {
          assert.ok(onHalfStep(x) && onHalfStep(y), `${label}: an arc ends off a cell edge`);
          assert.ok(
            inTile(x, tile) && inTile(y, tile),
            `${label}: an arc leaves the tile at ${x}, ${y}`
          );
          ends.add(key(x, y));
        }

        // The ends and the sweep must describe the quarter circle around the
        // stated corner. A wrong sweep draws a quarter around another point.
        const vx = arc.x2 - arc.x1;
        const vy = arc.y2 - arc.y1;
        const offset = arc.r / Math.SQRT2;
        const sign = arc.sweep === 1 ? 1 : -1;
        const centreX = (arc.x1 + arc.x2) / 2 - (sign * vy * offset) / Math.hypot(vx, vy);
        const centreY = (arc.y1 + arc.y2) / 2 + (sign * vx * offset) / Math.hypot(vx, vy);
        assert.ok(
          Math.hypot(centreX - arc.cx, centreY - arc.cy) < 0.02,
          `${label}: the sweep does not draw the arc around its corner`
        );
      }

      // Every edge midpoint is used, so the next tile joins whatever the cells hold.
      for (let i = 0; i < count; i++) {
        const mid = (i + 0.5) * pitch;
        for (const [x, y] of [
          [mid, 0],
          [tile, mid],
          [mid, tile],
          [0, mid],
        ]) {
          assert.ok(ends.has(key(x, y)), `${label}: the edge midpoint at ${x}, ${y} is open`);
        }
      }
    }
  }

  // The arrangement is fixed: a release must not reshuffle every picture.
  assert.equal(cellValue(0, 0, 1), 0.05130852316506207);
  const params = { cellSize: 32, strokeWidth: 2, color: '#3b82f6', seed: 7 };
  assert.notDeepEqual(truchetArcs({ ...params, seed: 8 }, 256), truchetArcs(params, 256));
});

test('confetti keeps its dots and shows them whole at the edges', () => {
  for (const tile of [64, 128, 256]) {
    for (const [count, radius] of [
      [1, 4],
      [40, 4],
      // Big dots in a small tile: some land near a corner and cross two edges.
      [400, 12],
    ]) {
      for (const seed of [1, 99]) {
        const params = { count, radius, color: '#3b82f6', seed };
        const dots = confettiDots(params, tile);
        // A copy sits one tile outside on an axis, so the dots inside are the first ones.
        const originals = dots.filter((d) => d.x >= 0 && d.x < tile && d.y >= 0 && d.y < tile);
        const label = `tile ${tile}, ${count} dots, radius ${radius}, seed ${seed}`;

        assert.equal(originals.length, count, `${label}: the tile needs ${count} dots`);
        assert.ok(
          dots.every((dot) => dot.r === params.radius),
          `${label}: a dot has the wrong size`
        );

        // The dotted picture on an endless sheet: every dot repeats on a grid of tiles.
        const around = (a: number, b: number) => {
          const d = Math.abs(a - b) % tile;
          return Math.min(d, tile - d);
        };
        const onSheet = (x: number, y: number) =>
          originals.some((dot) => Math.hypot(around(x, dot.x), around(y, dot.y)) <= dot.r + EPS);
        const inTile = (x: number, y: number) =>
          dots.some((dot) => Math.hypot(x - dot.x, y - dot.y) <= dot.r + EPS);

        // The tile must show the sheet: no missing part, and nothing extra.
        const step = tile / 24;
        for (let x = 0; x <= tile; x += step) {
          for (let y = 0; y <= tile; y += step) {
            assert.equal(
              inTile(x, y),
              onSheet(x, y),
              `${label}: the tile and the sheet differ at ${x}, ${y}`
            );
          }
        }

        // Every copy of a dot that shows inside the tile must be drawn there,
        // corners too. Another dot nearby must not hide a missing copy.
        const hasCopy = (x: number, y: number) =>
          dots.some((o) => Math.abs(o.x - x) < 0.01 && Math.abs(o.y - y) < 0.01);
        for (const dot of originals) {
          for (const k of [-1, 0, 1]) {
            for (const m of [-1, 0, 1]) {
              const cx = dot.x + k * tile;
              const cy = dot.y + m * tile;
              // The point of the tile nearest to this copy.
              const nx = Math.min(Math.max(cx, 0), tile);
              const ny = Math.min(Math.max(cy, 0), tile);
              if (Math.hypot(cx - nx, cy - ny) > dot.r) continue;
              assert.ok(hasCopy(cx, cy), `${label}: the tile misses the copy at ${cx}, ${cy}`);
            }
          }
        }
      }
    }
  }

  // The seed fixes the dots, so a new seed gives a new picture.
  const params = { count: 40, radius: 4, color: '#3b82f6', seed: 1 };
  assert.notDeepEqual(confettiDots({ ...params, seed: 2 }, 128), confettiDots(params, 128));
});

test('the seeded random function repeats and stays in range', () => {
  const first = seededRandom(7);
  const second = seededRandom(7);
  const other = seededRandom(8);

  for (let i = 0; i < 20; i++) {
    const value = first();
    assert.ok(value >= 0 && value < 1, `draw ${i} is ${value}, not between 0 and 1`);
    assert.equal(second(), value, `draw ${i} differs for the same seed`);
  }

  assert.notEqual(other(), seededRandom(7)(), 'a new seed gives a new start');
});

test('bricks repeat across the seam and alternate in rows', () => {
  for (const tile of [64, 128, 256]) {
    for (const brickWidth of [8, 32, 64]) {
      for (const brickHeight of [8, 24, 48]) {
        for (const gap of [0, 3, 12]) {
          for (const stagger of [true, false]) {
            const params = { brickWidth, brickHeight, gap, color: '#3b82f6', stagger };
            const body = generatePatternBody('bricks', params, tile);
            const rects = [
              ...body.matchAll(
                /<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)"/g
              ),
            ].map((m) => ({
              x: Number(m[1]),
              y: Number(m[2]),
              width: Number(m[3]),
              height: Number(m[4]),
            }));
            const label = `tile ${tile}, ${brickWidth}x${brickHeight}, gap ${gap}, stagger ${stagger}`;

            assert.ok(rects.length > 0, `${label}: bricks must draw something`);

            const pitchX = snapSpacing(brickWidth + gap, tile, false);
            const pitchY = snapSpacing(brickHeight + gap, tile, stagger);
            const cols = Math.round(tile / pitchX);
            const rows = Math.round(tile / pitchY);

            // Both pitches must divide the tile.
            assert.ok(
              Math.abs(cols * pitchX - tile) < EPS,
              `${label}: the columns do not fit the tile`
            );
            assert.ok(
              Math.abs(rows * pitchY - tile) < EPS,
              `${label}: the rows do not fit the tile`
            );
            if (stagger) {
              assert.equal(rows % 2, 0, `${label}: ${rows} rows do not pair up`);
            }

            // A brick must stay inside its cell, and must show whole.
            for (const rect of rects) {
              assert.ok(rect.width <= pitchX + EPS, `${label}: a brick is wider than its cell`);
              assert.ok(rect.height <= pitchY + EPS, `${label}: a brick is taller than its cell`);
              if (rect.x + rect.width > tile + 0.02) {
                assert.ok(
                  rects.some(
                    (other) =>
                      Math.abs(other.x - (rect.x - tile)) < 0.02 &&
                      Math.abs(other.y - rect.y) < 0.02
                  ),
                  `${label}: the right edge loses part of a brick at x ${rect.x}`
                );
              }
            }

            // The rows must alternate, and the first row must match the next tile.
            for (let row = 0; row < rows; row++) {
              const inRow = rects.filter((rect) => Math.abs(rect.y - row * pitchY) < 0.02);
              assert.ok(inRow.length > 0, `${label}: row ${row} is empty`);

              for (const rect of inRow) {
                const shift = ((rect.x % pitchX) + pitchX) % pitchX;
                const wanted = stagger && row % 2 === 1 ? pitchX / 2 : 0;
                assert.ok(
                  Math.abs(shift - wanted) < 0.02 || Math.abs(shift - pitchX) < 0.02,
                  `${label}: row ${row} starts at ${shift}, not ${wanted}`
                );
              }
            }
          }
        }
      }
    }
  }
});

test('stripes join at the seam', () => {
  for (const tile of [64, 128, 256]) {
    for (const width of [1, 12, 40]) {
      for (const gap of [0, 8, 30]) {
        for (const direction of [true, false]) {
          const body = generatePatternBody(
            'stripes',
            { width, gap, color: '#3b82f6', direction },
            tile
          );
          const bands = bandsFromBody(body);
          const angle = direction ? 45 : -45;
          const label = `tile ${tile}, width ${width}, gap ${gap}, direction ${direction}`;

          assert.ok(bands.length > 0, `${label}: stripes must draw something`);
          assert.match(
            body,
            /clip-path="url\(#stripe-clip\)"/,
            `${label}: the bands must be clipped`
          );

          // The period must divide the tile's length along the stripe normal.
          const { period, span, diagonal } = stripeBands(tile, width, gap);
          const periods = span / period;
          assert.ok(
            Math.abs(periods - Math.round(periods)) < 1e-6,
            `${label}: the period must divide the tile`
          );

          // The drawn bands must follow that period, and must cover the tile.
          const rule = bandRule(bands);
          assert.ok(
            Math.abs(rule.period - period) < 1e-6,
            `${label}: the drawn period ${rule.period} is not ${period}`
          );
          assert.ok(rule.width <= period + 1e-6, `${label}: a band is wider than the period`);
          assert.ok(
            rule.first <= tile / 2 - diagonal / 2 + 1e-6,
            `${label}: the bands start inside the tile`
          );
          const last = bands[bands.length - 1];
          assert.ok(
            last.x + last.width >= tile / 2 + diagonal / 2 - 1e-6,
            `${label}: the bands stop inside the tile`
          );

          // A point and the same point one tile away must look the same.
          for (let x = 0; x <= tile; x += tile / 8) {
            for (let y = 0; y <= tile; y += tile / 8) {
              const here = inBand(x, y, tile, angle, rule);
              assert.equal(
                inBand(x + tile, y, tile, angle, rule),
                here,
                `${label}: the seam at x ${x}, y ${y} does not match`
              );
              assert.equal(
                inBand(x, y + tile, tile, angle, rule),
                here,
                `${label}: the seam at x ${x}, y ${y} does not match`
              );
            }
          }
        }
      }
    }
  }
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
