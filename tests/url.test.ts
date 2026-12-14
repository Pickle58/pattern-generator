import test from 'node:test';
import assert from 'node:assert/strict';

import { decodeParams, encodeParams, parseShareUrl, shareSearch } from '../src/lib/url';

test('a share link keeps the background colour', () => {
  const parsed = parseShareUrl(new URLSearchParams(shareSearch('dots', { radius: 8 }, '#fde68a')));

  assert.equal(parsed.patternId, 'dots');
  assert.deepEqual(parsed.params, { radius: 8 });
  assert.equal(parsed.background, '#fde68a');
});

test('a transparent background stays out of the link', () => {
  const search = shareSearch('grid', { spacing: 32 });
  assert.ok(!search.includes('bg='), 'the link must have no bg field');
  assert.equal(parseShareUrl(new URLSearchParams(search)).background, null);
});

test('a link ignores a bad background', () => {
  const parsed = parseShareUrl(new URLSearchParams('type=grid&bg=url(x)'));
  assert.equal(parsed.background, null);
});

test('a share link keeps the tile size', () => {
  const parsed = parseShareUrl(
    new URLSearchParams(shareSearch('grid', { spacing: 32 }, 'transparent', 256))
  );

  assert.equal(parsed.tileSize, 256);
});

test('a link with no tile size, or a bad one, leaves the saved setting', () => {
  assert.equal(parseShareUrl(new URLSearchParams('type=grid')).tileSize, null);
  assert.equal(parseShareUrl(new URLSearchParams('type=grid&t=100')).tileSize, null);
});

test('params survive the round trip', () => {
  const params = { radius: 8, stagger: true, color: '#3b82f6' };
  assert.deepEqual(decodeParams(encodeParams(params)), params);
});
