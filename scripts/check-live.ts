/**
 * Check the live pages and card pictures after a deploy.
 *
 * The root page and every pattern page must carry the title, description and
 * share tags of this build. Each card picture must load, and its bytes must
 * match the local picture, so a stale card or an old version mark fails the
 * check. The check tries a few times while the new deploy reaches the site.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { patternOrder } from '../src/lib/patterns';
import { pageMetadata, patternPageMetadata, SITE_URL } from '../src/lib/metadata';
import { patternPageUrl } from '../src/lib/patternPages';
import { patternCardFile, previewImageFile } from '../src/lib/shareCard';
import { liveExpectation, livePageMismatches, type LiveExpectation } from '../src/lib/liveCheck';

interface Target {
  label: string;
  url: string;
  expected: LiveExpectation;
  file: string;
}

const ATTEMPTS = Math.max(1, Number(process.env.LIVE_CHECK_ATTEMPTS || 12));
const DELAY_MS = Math.max(0, Number(process.env.LIVE_CHECK_DELAY_MS || 5000));
const TIMEOUT_MS = 15000;

const targets: Target[] = [
  {
    label: 'root page',
    url: SITE_URL,
    expected: liveExpectation(pageMetadata),
    file: previewImageFile(),
  },
  ...patternOrder.map((id) => ({
    label: `pattern page ${id}`,
    url: patternPageUrl(id, SITE_URL),
    expected: liveExpectation(patternPageMetadata(id)),
    file: patternCardFile(id),
  })),
];

async function fetchWithTimeout(url: string, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function hashOf(bytes: Uint8Array | Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/** Check one page and its card picture. Return each way the live site is wrong. */
async function checkPage(target: Target, attempt: number): Promise<string[]> {
  const problems: string[] = [];

  try {
    const pageUrl = new URL(target.url);
    pageUrl.searchParams.set('live_check', `${Date.now()}-${attempt}`);
    const response = await fetchWithTimeout(pageUrl.href, {
      headers: { 'cache-control': 'no-cache' },
    });

    if (!response.ok) {
      problems.push(`${target.label}: page returned HTTP ${response.status}`);
    } else {
      const html = await response.text();
      for (const problem of livePageMismatches(html, target.expected)) {
        problems.push(`${target.label}: ${problem}`);
      }
    }
  } catch (error) {
    problems.push(`${target.label}: page fetch failed (${errorText(error)})`);
  }

  try {
    // The picture address carries the version mark, so a new card gets a new
    // address. The bytes must still match the local picture.
    const response = await fetchWithTimeout(target.expected.ogImage, {
      headers: { 'cache-control': 'no-cache' },
    });

    if (!response.ok) {
      problems.push(`${target.label}: card picture returned HTTP ${response.status}`);
    } else {
      const type = response.headers.get('content-type') ?? '';
      if (!type.startsWith('image/png')) {
        problems.push(`${target.label}: card picture has type "${type}", not image/png`);
      }
      const liveBytes = Buffer.from(await response.arrayBuffer());
      const localBytes = readFileSync(target.file);
      if (hashOf(liveBytes) !== hashOf(localBytes)) {
        problems.push(`${target.label}: card picture bytes differ from ${target.file}`);
      }
    }
  } catch (error) {
    problems.push(`${target.label}: card picture fetch failed (${errorText(error)})`);
  }

  return problems;
}

async function main(): Promise<void> {
  let failures: string[] = [];

  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    const results = await Promise.all(targets.map((target) => checkPage(target, attempt)));
    failures = results.flat();

    if (failures.length === 0) {
      console.log(
        `live check passed: ${targets.length} pages and card pictures match this build`
      );
      return;
    }

    console.error(`live check attempt ${attempt} of ${ATTEMPTS} failed:`);
    for (const failure of failures) console.error(`  - ${failure}`);
    if (attempt < ATTEMPTS) await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
  }

  console.error(`live check failed after ${ATTEMPTS} attempts`);
  process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
