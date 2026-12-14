import test from 'node:test';
import assert from 'node:assert/strict';

import { copyToClipboard } from '../src/lib/export';

/**
 * These run in Node, which has no page and no clipboard. The point is that a
 * copy which cannot happen says so, instead of throwing and saying nothing.
 */
test('a copy with no clipboard and no page reports that it did not copy', async () => {
  assert.equal(await copyToClipboard('https://example.com/'), false);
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
