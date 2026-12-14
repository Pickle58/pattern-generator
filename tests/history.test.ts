import test from 'node:test';
import assert from 'node:assert/strict';

import { initialState, patternReducer } from '../src/hooks/usePatternState';
import { COALESCE_MS, HISTORY_LIMIT } from '../src/lib/history';
import type { AppState } from '../src/types/pattern';

const start: AppState = { ...initialState, hydrated: true };

function edit(state: AppState, key: string, value: number, at: number = Date.now()): AppState {
  return patternReducer(state, { type: 'SET_PARAM', payload: { key, value }, at });
}

test('undo brings the settings back, and redo puts them forward', () => {
  const after = edit(start, 'spacing', 48, 1000);
  const undone = patternReducer(after, { type: 'UNDO' });

  assert.equal(undone.params.spacing, start.params.spacing);
  assert.equal(undone.history.length, 0);

  const redone = patternReducer(undone, { type: 'REDO' });
  assert.equal(redone.params.spacing, 48);
  assert.equal(redone.future.length, 0);
});

test('a fast drag on one slider is one undo step', () => {
  let state = edit(start, 'spacing', 10, 1000);
  state = edit(state, 'spacing', 20, 1100);
  state = edit(state, 'spacing', 30, 1500);

  assert.equal(state.history.length, 1);
  const undone = patternReducer(state, { type: 'UNDO' });
  assert.equal(undone.params.spacing, start.params.spacing);
});

test('a pause starts a new step', () => {
  let state = edit(start, 'spacing', 10, 1000);
  state = edit(state, 'spacing', 20, 1000 + COALESCE_MS + 1);

  assert.equal(state.history.length, 2);
});

test('a change to another control is a new step', () => {
  let state = edit(start, 'spacing', 10, 1000);
  state = edit(state, 'strokeWidth', 5, 1050);

  assert.equal(state.history.length, 2);
});

test('a new edit clears the redo list', () => {
  const undone = patternReducer(edit(start, 'spacing', 48, 1000), { type: 'UNDO' });
  const edited = edit(undone, 'spacing', 99, 1000 + COALESCE_MS + 1);

  assert.equal(edited.future.length, 0);
});

test('the history stops at its limit', () => {
  let state = start;
  for (let i = 0; i < HISTORY_LIMIT + 10; i++) {
    state = edit(state, 'spacing', i, 1000 + i * (COALESCE_MS + 1));
  }

  assert.equal(state.history.length, HISTORY_LIMIT);
});

test('randomize can be undone, and a fresh page starts with no history', () => {
  const randomized = patternReducer(start, { type: 'RANDOMIZE_PARAMS', at: 1000 });
  assert.equal(randomized.params.spacing === start.params.spacing, false);

  const undone = patternReducer(randomized, { type: 'UNDO' });
  assert.deepEqual(undone.params, start.params);

  const hydrated = patternReducer(undone, { type: 'HYDRATE', payload: {} });
  assert.equal(hydrated.history.length, 0);
  assert.equal(hydrated.future.length, 0);
});
