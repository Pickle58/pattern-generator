/** What a copy button did, for the line that tells the user. */
export type CopyState = 'css' | 'css-failed' | 'share' | 'share-failed';

const MESSAGES: Record<CopyState, string> = {
  css: 'CSS copied',
  'css-failed': 'Could not copy the CSS',
  share: 'Link copied',
  'share-failed': 'Could not copy the link',
};

/** The short line a screen reader reads after a copy. */
export function copyMessage(state: CopyState): string {
  return MESSAGES[state];
}

export function copyFailed(state: CopyState): boolean {
  return state.endsWith('-failed');
}
