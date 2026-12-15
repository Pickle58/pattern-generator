import test from 'node:test';
import assert from 'node:assert/strict';

import {
  changedParams,
  decodeParams,
  encodeParams,
  keptShareSearch,
  parseShareUrl,
  patternAddress,
  shareLink,
  shareSearch,
} from '../src/lib/url';
import { getDefaultParams } from '../src/lib/patterns';
import { DEFAULT_TILE_SIZE } from '../src/lib/tileSize';

test('a share query keeps the background colour and leaves the pattern to the page', () => {
  const search = shareSearch('dots', { radius: 12 }, '#fde68a');
  const parsed = parseShareUrl(new URLSearchParams(search));

  assert.equal(parsed.patternId, null);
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

test('a default link holds no query at all', () => {
  assert.equal(shareSearch('grid', getDefaultParams('grid')), '');
  assert.equal(
    shareSearch('confetti', getDefaultParams('confetti'), 'transparent', DEFAULT_TILE_SIZE),
    ''
  );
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

test('a share link points at the pattern page', () => {
  const search = shareSearch('grid', { spacing: 48 });
  // The app lives under a base path on GitHub Pages.
  assert.equal(
    shareLink('https://pickle58.github.io/pattern-generator/', 'grid', search, '/pattern-generator'),
    `https://pickle58.github.io/pattern-generator/pattern/grid/${search}`
  );
});

test('a share link drops an old query and a hash', () => {
  const search = shareSearch('dots', { radius: 12 });
  assert.equal(
    shareLink('http://localhost:3000/?type=grid#top', 'dots', search, ''),
    `http://localhost:3000/pattern/dots/${search}`
  );
});

test('a pattern address holds the pattern path and its settings', () => {
  const params = { ...getDefaultParams('waves'), amplitude: 30 };
  const address = patternAddress('waves', params, '#fde68a', 256, '/pattern-generator');

  assert.ok(address.startsWith('/pattern-generator/pattern/waves/?'));
  const parsed = parseShareUrl(new URLSearchParams(address.split('?')[1]));
  assert.deepEqual(parsed.params, { amplitude: 30 });
  assert.equal(parsed.tileSize, 256);
  assert.equal(parsed.background, '#fde68a');
  assert.equal(
    patternAddress('grid', getDefaultParams('grid'), 'transparent', DEFAULT_TILE_SIZE, ''),
    '/pattern/grid/'
  );
});

test('an old link keeps only its settings on the pattern page', () => {
  assert.equal(
    keptShareSearch('?type=confetti&p=abc&t=256&bg=%23fde68a&utm_source=chat'),
    '?p=abc&t=256&bg=%23fde68a'
  );
  assert.equal(keptShareSearch('?type=waves'), '');
});

test('params survive the round trip', () => {
  const params = { radius: 8, stagger: true, color: '#3b82f6' };
  assert.deepEqual(decodeParams(encodeParams(params)), params);
});
