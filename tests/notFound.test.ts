import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeBasePath, toolAddress } from '../src/lib/basePath';

test('a base path without a leading slash gets one', () => {
  assert.equal(normalizeBasePath('pattern-generator'), '/pattern-generator');
  assert.equal(normalizeBasePath('/pattern-generator'), '/pattern-generator');
  assert.equal(normalizeBasePath(''), '');
});

test('a wrong page without settings leads to the tool', () => {
  assert.equal(toolAddress('', '/pattern-generator'), '/pattern-generator/');
});

test('a wrong page with a share link keeps the settings', () => {
  assert.equal(
    toolAddress('?type=confetti&p=abc&t=256&bg=%23fde68a', '/pattern-generator'),
    '/pattern-generator/?type=confetti&p=abc&t=256&bg=%23fde68a'
  );
});

test('a wrong page drops settings that are not a share link', () => {
  assert.equal(toolAddress('?type=grid&utm_source=chat', '/pattern-generator'), '/pattern-generator/?type=grid');
});

test('a wrong page works with no base path', () => {
  assert.equal(toolAddress('?type=grid', ''), '/?type=grid');
});
