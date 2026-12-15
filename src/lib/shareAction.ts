/** What the Share button did. */
export type ShareResult = 'shared' | 'cancelled' | 'share' | 'share-failed';

/** The data passed to the browser's share sheet. */
export interface ShareData {
  title: string;
  text: string;
}

/** The browser share sheet function, or undefined when there is none. */
export type ShareSheet = (data: ShareData) => Promise<void>;

/** The text a share holds: the page title, then the pattern page link. */
export function shareText(title: string, link: string): string {
  return `${title}\n${link}`;
}

/** The browser's share sheet, when the browser has one. */
export function browserShareSheet(): ShareSheet | undefined {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return undefined;
  }
  return navigator.share.bind(navigator);
}

function isCancel(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: string }).name === 'AbortError'
  );
}

/**
 * Share with the phone's share sheet when the browser has one.
 *
 * The share text holds the page title and the pattern page link, so a chat app
 * shows the card of that pattern. When there is no share sheet, or it fails,
 * copy the link. When the user closes the sheet, do nothing more.
 */
export async function sharePattern(
  title: string,
  link: string,
  options: {
    share?: ShareSheet;
    copy: (text: string) => Promise<boolean>;
  }
): Promise<ShareResult> {
  if (options.share) {
    try {
      await options.share({ title, text: shareText(title, link) });
      return 'shared';
    } catch (error) {
      if (isCancel(error)) return 'cancelled';
      // A share sheet that fails falls back to a copy.
    }
  }

  const copied = await options.copy(link);
  return copied ? 'share' : 'share-failed';
}
