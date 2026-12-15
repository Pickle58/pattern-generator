import test from 'node:test';
import assert from 'node:assert/strict';

import {
  changedParams,
  decodeParams,
  encodeParams,
  parseShareUrl,
  shareLink,
  shareSearch,
} from '../src/lib/url';
import { getDefaultParams } from '../src/lib/patterns';
import { DEFAULT_TILE_SIZE } from '../src/lib/tileSize';

test('a share link keeps the background colour', () => {
  const parsed = parseShareUrl(new URLSearchParams(shareSearch('dots', { radius: 12 }, '#fde68a')));

  assert.equal(parsed.patternId, 'dots');
  assert.deepEqual(parsed.params, { radius: 12 });
  assert.equal(parsed.background, '#fde68a');
});

test('a transparent background stays out of the link', () => {
  const search = shareSearch('grid', { spacing: 48 });
  assert.ok(!search.includes('bg='), 'the link must have no bg field');
  assert.equal(parseShareUrl(new URLSearchParams(search)).background, null);
});

test('a link ignores a bad background', () => {
  const parsed = parseShareUrl(new URLSearchParams('type=grid&bg=url(x)'));
  assert.equal(parsed.background, null);
});

test('a share link keeps the tile size', () => {
  const parsed = parseShareUrl(
    new URLSearchParams(shareSearch('grid', { spacing: 32 }, 'transparent', 512))
  );

  assert.equal(parsed.tileSize, 512);
});

test('a link with no tile size, or a bad one, leaves the saved setting', () => {
  assert.equal(parseShareUrl(new URLSearchParams('type=grid')).tileSize, null);
  assert.equal(parseShareUrl(new URLSearchParams('type=grid&t=100')).tileSize, null);
});

test('a link holds only the pattern name when every setting is a default', () => {
  assert.equal(shareSearch('grid', getDefaultParams('grid')), '?type=grid');
  assert.equal(shareSearch('confetti', getDefaultParams('confetti'), 'transparent', DEFAULT_TILE_SIZE), '?type=confetti');
});

test('a short link stays short', () => {
  const search = shareSearch('confetti', getDefaultParams('confetti'));
  assert.ok(search.length <= 20, `a default link must stay short, but it is ${search.length} characters`);
});

test('a link keeps only the settings that change', () => {
  const params = { ...getDefaultParams('dots'), radius: 12 };
  const search = shareSearch('dots', params);
  const parsed = parseShareUrl(new URLSearchParams(search));

  assert.deepEqual(parsed.params, { radius: 12 }, 'only the changed setting belongs in the link');
  assert.deepEqual(changedParams('dots', params), { radius: 12 });
  assert.ok(!search.includes('color'), 'a default colour must stay out of the link');
});

test('an old link with every setting still opens the same pattern', () => {
  // What the app wrote before the links got short.
  const params = {
    radius: 12,
    spacing: 48,
    offsetX: 0,
    offsetY: 0,
    color: '#fde68a',
    stagger: true,
  };
  const old = `?type=dots&p=${encodeParams(params)}&t=256&bg=%23fde68a`;

  const parsed = parseShareUrl(new URLSearchParams(old));
  assert.equal(parsed.patternId, 'dots');
  assert.deepEqual(parsed.params, params);
  assert.equal(parsed.tileSize, 256);
  assert.equal(parsed.background, '#fde68a');
});

test('a share link keeps the page path', () => {
  const search = shareSearch('grid', { spacing: 48 });
  // The app lives under a base path on GitHub Pages.
  assert.equal(
    shareLink('https://pickle58.github.io/pattern-generator/', search),
    `https://pickle58.github.io/pattern-generator/${search}`
  );
});

test('a share link drops an old query and a hash', () => {
  const search = shareSearch('dots', { radius: 12 });
  assert.equal(shareLink('http://localhost:3000/?type=grid#top', search), `http://localhost:3000/${search}`);
});

test('params survive the round trip', () => {
  const params = { radius: 8, stagger: true, color: '#3b82f6' };
  assert.deepEqual(decodeParams(encodeParams(params)), params);
});
