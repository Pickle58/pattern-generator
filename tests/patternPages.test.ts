import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { patternOrder, patterns } from '../src/lib/patterns';
import {
  patternDescription,
  patternName,
  patternPageUrl,
  patternPath,
  patternPictureAlt,
  patternTitle,
  patternTwitterAlt,
  routePattern,
} from '../src/lib/patternPages';
import {
  pageMetadata,
  patternPageMetadata,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
} from '../src/lib/metadata';
import { patternCardUrl, previewImageUrl } from '../src/lib/shareCard';

test('a pattern page path carries the pattern name under the site path', () => {
  assert.equal(patternPath('waves'), '/pattern/waves/');
  assert.equal(patternPath('waves', '/pattern-generator'), '/pattern-generator/pattern/waves/');
  assert.equal(patternPageUrl('waves', SITE_URL), `${SITE_URL}pattern/waves/`);
});

test('only a known pattern path opens a pattern page', () => {
  assert.equal(routePattern('/pattern/waves/', ''), 'waves');
  assert.equal(routePattern('/pattern-generator/pattern/waves/', '/pattern-generator'), 'waves');
  assert.equal(routePattern('/pattern/waves', ''), 'waves');
  assert.equal(routePattern('/', ''), null);
  assert.equal(routePattern('/pattern/nope/', ''), null);
  assert.equal(routePattern('/pattern/', ''), null);
  assert.equal(routePattern('/waves/', ''), null);
});

test('each pattern page has its own tags and card picture', () => {
  const titles = new Set<string>();

  for (const id of patternOrder) {
    const tags = patternPageMetadata(id) as any;
    const name = patterns[id].name;
    const picture = patternCardUrl(id, SITE_URL);

    assert.equal(patternName(id), name);
    assert.equal(tags.title, patternTitle(id));
    assert.ok(tags.title.includes(name));
    assert.equal(tags.description, patternDescription(id));
    assert.ok(tags.description.length <= 60, `${id} description is too long`);
    assert.ok(tags.description.includes(name));
    assert.equal(tags.openGraph.title, tags.title);
    assert.equal(tags.openGraph.description, tags.description);
    assert.equal(tags.openGraph.url, patternPageUrl(id, SITE_URL));
    assert.equal(tags.twitter.title, tags.title);
    assert.equal(tags.twitter.description, tags.description);
    assert.equal(tags.twitter.card, 'summary_large_image');
    assert.equal(tags.openGraph.images[0].url, picture);
    assert.equal(tags.openGraph.images[0].width, 1200);
    assert.equal(tags.openGraph.images[0].height, 630);
    assert.equal(tags.openGraph.images[0].type, 'image/png');
    assert.equal(tags.openGraph.images[0].alt, patternPictureAlt(id));
    assert.equal(tags.twitter.images[0].url, picture);
    assert.equal(tags.twitter.images[0].alt, patternTwitterAlt(id));
    assert.notEqual(
      picture,
      previewImageUrl(SITE_URL),
      'a pattern card must not be the default card'
    );
    assert.ok(!titles.has(tags.title), 'every pattern page needs its own title');
    titles.add(tags.title);
  }
});

test('the default page keeps its own tags and card picture', () => {
  const tags = pageMetadata as any;

  assert.equal(tags.title, SITE_TITLE);
  assert.equal(tags.description, SITE_DESCRIPTION);
  assert.equal(tags.openGraph.url, SITE_URL);
  assert.equal(tags.openGraph.title, SITE_TITLE);
  assert.equal(tags.openGraph.images[0].url, previewImageUrl(SITE_URL));
});

test('the pattern page file builds every pattern and sends its own tags', () => {
  const file = path.join(process.cwd(), 'src', 'app', 'pattern', '[id]', 'page.tsx');
  const source = readFileSync(file, 'utf8');

  assert.match(source, /generateStaticParams/);
  assert.match(source, /patternOrder/);
  assert.match(source, /generateMetadata/);
  assert.match(source, /patternPageMetadata/);
});

test('the root page renders the shared tool view', () => {
  const source = readFileSync(path.join(process.cwd(), 'src', 'app', 'page.tsx'), 'utf8');

  assert.match(source, /PatternApp/);
});
