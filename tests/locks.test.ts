import test from 'node:test';
import assert from 'node:assert/strict';

import { initialState, patternReducer } from '../src/hooks/usePatternState';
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

test('a randomize with a lock on is still one undo step', () => {
  const locked = patternReducer(start, { type: 'TOGGLE_LOCK', key: 'color' });
  const after = patternReducer(locked, { type: 'RANDOMIZE_PARAMS', at: 1000 });
  const undone = patternReducer(after, { type: 'UNDO' });

  assert.deepEqual(undone.params, start.params);
});
