import test from 'node:test';
import assert from 'node:assert/strict';

import { sharePattern, shareText } from '../src/lib/shareAction';
import type { ShareData, ShareSheet } from '../src/lib/shareAction';

const title = 'Waves Pattern - Seamless SVG Pattern Generator';
const link = 'https://pickle58.github.io/pattern-generator/pattern/waves/?p=abc';

test('the share text holds the page title and the pattern page link', () => {
  const text = shareText(title, link);

  assert.equal(text, `${title}\n${link}`);
  assert.ok(text.includes(title));
  assert.ok(text.includes(link));
});

test('the share sheet gets the page title and the pattern page link in its text', async () => {
  const calls: ShareData[] = [];
  let copied = '';
  const share: ShareSheet = async (data) => {
    calls.push(data);
  };

  const result = await sharePattern(title, link, {
    share,
    copy: async (text) => {
      copied = text;
      return true;
    },
  });

  assert.equal(result, 'shared');
  assert.deepEqual(calls, [{ title, text: `${title}\n${link}` }]);
  assert.equal(copied, '', 'a good share must not copy the link too');
});

test('closing the share sheet does nothing more', async () => {
  let copied = false;
  const share: ShareSheet = async () => {
    const error = new Error('closed');
    error.name = 'AbortError';
    throw error;
  };

  const result = await sharePattern(title, link, {
    share,
    copy: async () => {
      copied = true;
      return true;
    },
  });

  assert.equal(result, 'cancelled');
  assert.equal(copied, false, 'a closed share sheet must not copy the link');
});

test('a browser with no share sheet copies the link', async () => {
  let copied = '';
  const result = await sharePattern(title, link, {
    copy: async (text) => {
      copied = text;
      return true;
    },
  });

  assert.equal(result, 'share');
  assert.equal(copied, link);
});

test('a failed share sheet falls back to a copy', async () => {
  let copied = '';
  const share: ShareSheet = async () => {
    throw new Error('not allowed');
  };

  const result = await sharePattern(title, link, {
    share,
    copy: async (text) => {
      copied = text;
      return true;
    },
  });

  assert.equal(result, 'share');
  assert.equal(copied, link);
});

test('a failed share and a failed copy reports that it did not copy', async () => {
  const share: ShareSheet = async () => {
    throw new Error('not allowed');
  };

  const result = await sharePattern(title, link, {
    share,
    copy: async () => false,
  });

  assert.equal(result, 'share-failed');
});
