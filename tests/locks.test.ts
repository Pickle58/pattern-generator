import test from 'node:test';
import assert from 'node:assert/strict';

import { initialState, patternReducer } from '../src/hooks/usePatternState';
import { fixVisibility } from '../src/lib/utils';
import type { AppState } from '../src/types/pattern';

const start: AppState = { ...initialState, hydrated: true };

test('randomize keeps a locked colour', () => {
  const locked = patternReducer(start, { type: 'TOGGLE_LOCK', key: 'color' });
  const before = locked.params.color;
  const after = patternReducer(locked, { type: 'RANDOMIZE_PARAMS', at: 1000 });

  assert.equal(after.params.color, before);
});

test('randomize keeps every locked control', () => {
  let state = start;
  for (const key of ['color', 'spacing', 'strokeWidth']) {
    state = patternReducer(state, { type: 'TOGGLE_LOCK', key });
  }
  const before = { ...state.params };
  const after = patternReducer(state, { type: 'RANDOMIZE_PARAMS', at: 1000 });

  assert.equal(after.params.color, before.color);
  assert.equal(after.params.spacing, before.spacing);
  assert.equal(after.params.strokeWidth, before.strokeWidth);
});

test('a lock for a control this pattern lacks is ignored', () => {
  const state = patternReducer(start, { type: 'TOGGLE_LOCK', key: 'radius' });
  const after = patternReducer(state, { type: 'RANDOMIZE_PARAMS', at: 1000 });

  assert.equal(typeof after.params.spacing, 'number');
  assert.equal('radius' in after.params, false);
});

test('a lock can be turned off again', () => {
  const on = patternReducer(start, { type: 'TOGGLE_LOCK', key: 'color' });
  const off = patternReducer(on, { type: 'TOGGLE_LOCK', key: 'color' });

  assert.deepEqual(on.locked, ['color']);
  assert.deepEqual(off.locked, []);
});

test('a locked stroke turns Fill on instead', () => {
  const params = { fill: false, strokeWidth: 0 };
  fixVisibility(params, ['strokeWidth']);

  assert.equal(params.fill, true);
  assert.equal(params.strokeWidth, 0);
});

test('a locked Fill raises the stroke instead', () => {
  const params = { fill: false, strokeWidth: 0.2 };
  fixVisibility(params, ['fill']);

  assert.equal(params.fill, false);
  assert.equal(params.strokeWidth, 0.5);
});

test('both locked keeps the choice, even when the pattern is empty', () => {
  const params = { fill: false, strokeWidth: 0 };
  fixVisibility(params, ['fill', 'strokeWidth']);

  assert.deepEqual(params, { fill: false, strokeWidth: 0 });
});

test('randomize keeps a locked zero stroke and turns Fill on', () => {
  let state = patternReducer(start, { type: 'SET_PATTERN', payload: 'hexagons', at: 1 });
  state = patternReducer(state, {
    type: 'SET_PARAM',
    payload: { key: 'strokeWidth', value: 0 },
    at: 2,
  });
  state = patternReducer(state, { type: 'TOGGLE_LOCK', key: 'strokeWidth' });

  const after = patternReducer(state, { type: 'RANDOMIZE_PARAMS', at: 5000 });
  assert.equal(after.params.strokeWidth, 0);
  assert.equal(after.params.fill, true);
});

test('a randomize with a lock on is still one undo step', () => {
  const locked = patternReducer(start, { type: 'TOGGLE_LOCK', key: 'color' });
  const after = patternReducer(locked, { type: 'RANDOMIZE_PARAMS', at: 1000 });
  const undone = patternReducer(after, { type: 'UNDO' });

  assert.deepEqual(undone.params, start.params);
});
