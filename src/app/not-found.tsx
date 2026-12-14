'use client';

import { useEffect } from 'react';
import { basePath, toolAddress } from '@/lib/basePath';

const toolHref = `${basePath}/`;

/**
 * The page for an address that holds no page.
 *
 * A share link can lose its path in a chat app, or grow old. When the settings
 * are still in the address, this page opens the tool with them. Otherwise it
 * says the link is wrong and offers a way back.
 */
export default function NotFound() {
  useEffect(() => {
    const address = toolAddress(window.location.search);
    if (address !== toolHref) window.location.replace(address);
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-400">
          404
        </p>
        <h1 className="mt-2 text-2xl font-bold">This link is not a page</h1>
        <p className="mt-3 text-gray-600 dark:text-gray-300">
          The address may be cut short or out of date. The pattern generator still works, and it
          opens with a new pattern.
        </p>
        <a
          href={toolHref}
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:bg-primary-500 dark:hover:bg-primary-600"
        >
          Open the pattern generator
        </a>
      </div>
    </main>
  );
}
