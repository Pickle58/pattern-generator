/** What the Share button did. */
export type ShareResult = 'shared' | 'cancelled' | 'share' | 'share-failed';

/** The data passed to the browser's share sheet. */
export interface ShareData {
  title: string;
  text: string;
  /** A card picture that matches the link's settings, when the browser shares files. */
  files?: File[];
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

/** True when the browser can share these files. */
export function browserCanShareFiles(files: File[]): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    return navigator.canShare({ files });
  } catch {
    return false;
  }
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
    files?: File[];
  }
): Promise<ShareResult> {
  if (options.share) {
    const text = shareText(title, link);
    const data: ShareData = { title, text };
    if (options.files?.length) data.files = options.files;

    const first = await tryShare(options.share, data);
    // A browser or share target that refuses the picture gets the link alone.
    const outcome =
      first === 'failed' && data.files
        ? await tryShare(options.share, { title, text })
        : first;
    if (outcome === 'shared') return 'shared';
    if (outcome === 'cancelled') return 'cancelled';
    // A share sheet that fails falls back to a copy.
  }

  const copied = await options.copy(link);
  return copied ? 'share' : 'share-failed';
}

/** Run one share sheet call. A closed sheet is not a failure. */
async function tryShare(
  share: ShareSheet,
  data: ShareData
): Promise<'shared' | 'cancelled' | 'failed'> {
  try {
    await share(data);
    return 'shared';
  } catch (error) {
    return isCancel(error) ? 'cancelled' : 'failed';
  }
}
