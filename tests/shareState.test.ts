import test from 'node:test';
import assert from 'node:assert/strict';

import { initialState, patternReducer } from '../src/hooks/usePatternState';
import { hydratePayload } from '../src/lib/hydrate';
import { getDefaultParams } from '../src/lib/patterns';
import { encodeParams } from '../src/lib/url';
import type { PatternId } from '../src/types/pattern';

// A reader who saved other settings before opening the link.
const savedSettings = {
  darkMode: true,
  tileSize: 256,
  backgroundColor: '#fde68a',
  showTiled: false,
};

/** Open a link the way the page does, and return the state that comes out. */
function open(search: string, routeId: PatternId | null = null) {
  return patternReducer(initialState, {
    type: 'HYDRATE',
    payload: hydratePayload(search, savedSettings, routeId),
  });
}

test('a link with only a pattern name opens that pattern with its defaults', () => {
  const state = open('?type=confetti');

  assert.equal(state.currentPattern, 'confetti');
  assert.deepEqual(state.params, getDefaultParams('confetti'));
});

test('a link with only a pattern name leaves the saved size and colour alone', () => {
  const state = open('?type=truchet');

  assert.equal(state.currentPattern, 'truchet');
  assert.equal(state.tileSize, 256, 'a link with no size keeps the saved size');
  assert.equal(state.backgroundColor, '#fde68a', 'a link with no colour keeps the saved colour');
  assert.equal(state.darkMode, true);
});

test('a link with no pattern name leaves the saved pattern alone', () => {
  const state = open('');

  assert.equal(state.currentPattern, initialState.currentPattern);
});

test('a link wins over the saved settings', () => {
  const state = open(`?type=dots&p=${encodeParams({ radius: 20 })}&t=512&bg=%23111827`);

  assert.equal(state.currentPattern, 'dots');
  assert.equal(state.params.radius, 20);
  assert.equal(state.params.spacing, 32, 'a setting the link leaves out comes from the defaults');
  assert.equal(state.tileSize, 512);
  assert.equal(state.backgroundColor, '#111827');
});

test('a link with a bad value falls back to the default', () => {
  const state = open(`?type=dots&p=${encodeParams({ radius: 5000 })}`);

  assert.equal(state.currentPattern, 'dots');
  assert.equal(state.params.radius, getDefaultParams('dots').radius);
});

test('a pattern page opens its pattern with the settings from the query', () => {
  const state = open(`?p=${encodeParams({ radius: 20 })}&t=512`, 'dots');

  assert.equal(state.currentPattern, 'dots');
  assert.equal(state.params.radius, 20);
  assert.equal(state.params.spacing, 32, 'a setting the query leaves out comes from the defaults');
  assert.equal(state.tileSize, 512);
  assert.equal(state.backgroundColor, '#fde68a', 'a query with no colour keeps the saved colour');
});

test('a pattern page opens its pattern with its defaults when the query holds no settings', () => {
  const state = open('', 'waves');

  assert.equal(state.currentPattern, 'waves');
  assert.deepEqual(state.params, getDefaultParams('waves'));
  assert.equal(state.tileSize, 256);
});

test('a pattern page wins over an old pattern name in the query', () => {
  const state = open('?type=grid', 'waves');

  assert.equal(state.currentPattern, 'waves');
  assert.deepEqual(state.params, getDefaultParams('waves'));
});
