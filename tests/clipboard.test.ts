import test from 'node:test';
import assert from 'node:assert/strict';

import { copyToClipboard } from '../src/lib/export';
import { copyFailed, copyMessage } from '../src/lib/copyMessage';

/**
 * These run in Node, which has no page and no clipboard. The point is that a
 * copy which cannot happen says so, instead of throwing and saying nothing.
 */
test('a copy with no clipboard and no page reports that it did not copy', async () => {
  assert.equal(await copyToClipboard('https://example.com/'), false);
});

test('a good copy says which text it copied', () => {
  assert.equal(copyMessage('css'), 'CSS copied');
  assert.equal(copyMessage('share'), 'Link copied');
  assert.equal(copyMessage('shared'), 'Shared');
  assert.equal(copyFailed('css'), false);
  assert.equal(copyFailed('share'), false);
  assert.equal(copyFailed('shared'), false);
});

test('a failed copy never says it copied', () => {
  assert.equal(copyMessage('css-failed'), 'Could not copy the CSS');
  assert.equal(copyMessage('share-failed'), 'Could not copy the link');
  assert.equal(copyFailed('css-failed'), true);
  assert.equal(copyFailed('share-failed'), true);

  for (const state of ['css-failed', 'share-failed'] as const) {
    assert.ok(!copyMessage(state).toLowerCase().includes('copied'), 'a failed copy must not say copied');
  }
});

test('a copy the browser refuses reports that it did not copy', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator');

  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      clipboard: {
        writeText: async () => {
          throw new Error('blocked');
        },
      },
    },
  });

  try {
    assert.equal(await copyToClipboard('https://example.com/'), false);
  } finally {
    if (original) Object.defineProperty(globalThis, 'navigator', original);
    else delete (globalThis as any).navigator;
  }
});
