import test from 'node:test';
import assert from 'node:assert/strict';

import { formatParamLabel } from '../src/lib/utils';

test('a toggle label says what a ticked box means', () => {
  // "Direction" alone does not say which way the stripes go when it is on.
  assert.equal(formatParamLabel('direction'), 'Upward slant');
});

test('other keys keep their generated labels', () => {
  assert.equal(formatParamLabel('strokeWidth'), 'Stroke Width');
  assert.equal(formatParamLabel('showHorizontal'), 'Show Horizontal');
  assert.equal(formatParamLabel('color'), 'Color');
});
