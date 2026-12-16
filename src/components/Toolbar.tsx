'use client';

import { useRef, useState } from 'react';
import { Button } from './ui/Button';
import { QrModal } from './QrModal';
import { usePatternContext } from '@/context/PatternContext';
import {
  buildOptimizedSvg,
  copyToClipboard,
  downloadFile,
  generateCssBackground,
} from '@/lib/export';
import { shareLink } from '@/lib/url';
import { patternTitle } from '@/lib/patternPages';
import { browserCanShareFiles, browserShareSheet, sharePattern } from '@/lib/shareAction';
import { shareCardFile } from '@/lib/shareCardFile';
import { copyFailed, copyMessage } from '@/lib/copyMessage';
import type { CopyState } from '@/lib/copyMessage';
import { Check, Copy, Download, Grid, Layout, Moon, QrCode, Redo2, Share2, Sun, Undo2 } from 'lucide-react';

export function Toolbar() {
  const {
    state,
    toggleTiled,
    toggleDarkMode,
    toggleGallery,
    toggleExport,
    undo,
    redo,
    canUndo,
    canRedo,
    shareUrl,
  } = usePatternContext();
  const { currentPattern, params, tileSize, backgroundColor, showTiled, darkMode, galleryOpen } =
    state;

  const [onLightTab, setOnLightTab] = useState<'svg' | 'css'>('svg');
  const [copied, setCopied] = useState<CopyState | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrLink, setQrLink] = useState('');
  const messageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Show what a copy did, and clear the line after a moment. */
  const showCopyResult = (result: CopyState) => {
    if (messageTimer.current) clearTimeout(messageTimer.current);
    setCopied(result);
    // A failed message stays a little longer, so it can be read.
    messageTimer.current = setTimeout(() => setCopied(null), copyFailed(result) ? 4000 : 2000);
  };

  const buildSvg = () => buildOptimizedSvg(currentPattern, params, tileSize, backgroundColor);

  const handlePrimaryAction = async () => {
    const svg = buildSvg();
    if (onLightTab === 'svg') {
      downloadFile(svg, `pattern-${currentPattern}.svg`, 'image/svg+xml');
    } else {
      const done = await copyToClipboard(generateCssBackground(svg, backgroundColor));
      showCopyResult(done ? 'css' : 'css-failed');
    }
  };

  const handleShare = async () => {
    const link = shareLink(window.location.href, currentPattern, shareUrl);
    const share = browserShareSheet();
    let files: File[] | undefined;

    // The link preview on a static host keeps the sample picture. Share a card
    // made from the current settings too, when the browser can send files.
    if (share) {
      try {
        const card = await shareCardFile(currentPattern, params, tileSize, backgroundColor);
        if (browserCanShareFiles([card])) files = [card];
      } catch {
        // A browser that cannot draw the card still shares the link.
      }
    }

    const result = await sharePattern(patternTitle(currentPattern), link, {
      share,
      copy: copyToClipboard,
      files,
    });
    // A user who closes the share sheet gets no message and no copy.
    if (result === 'cancelled') return;
    showCopyResult(result);
  };

  const openQr = () => {
    setQrLink(shareLink(window.location.href, currentPattern, shareUrl));
    setQrOpen(true);
  };

  // A screen reader reads this line when it changes.
  const statusMessage = copied ? copyMessage(copied) : '';
  const statusFailed = copied ? copyFailed(copied) : false;

  return (
    <header className="flex flex-col gap-3 border-b border-gray-200 p-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Pattern Generator</h1>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTiled}
          aria-pressed={showTiled}
          aria-label="Toggle tiled view"
          className={showTiled ? 'bg-primary-100 dark:bg-primary-900/30' : ''}
        >
          <Grid className="h-4 w-4" />
          <span className="hidden sm:inline">Tiled</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={toggleDarkMode}
          aria-label={darkMode ? 'Light mode' : 'Dark mode'}
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={toggleGallery}
          aria-pressed={galleryOpen}
          aria-label="Toggle gallery"
          className={galleryOpen ? 'bg-primary-100 dark:bg-primary-900/30' : ''}
        >
          <Layout className="h-4 w-4" />
          <span className="hidden sm:inline">Gallery</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={undo}
          disabled={!canUndo}
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={redo}
          disabled={!canRedo}
          aria-label="Redo"
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 className="h-4 w-4" />
        </Button>

        <div className="mx-1 hidden h-6 w-px bg-gray-200 dark:bg-gray-700 sm:block" />

        <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-800">
          <Button
            variant={onLightTab === 'svg' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setOnLightTab('svg')}
          >
            SVG
          </Button>
          <Button
            variant={onLightTab === 'css' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setOnLightTab('css')}
          >
            CSS
          </Button>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handlePrimaryAction}
          aria-label={onLightTab === 'svg' ? 'Download SVG' : 'Copy CSS'}
        >
          {onLightTab === 'svg' ? (
            <>
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Download</span>
            </>
          ) : copied === 'css' ? (
            <>
              <Check className="h-4 w-4" />
              <span className="hidden sm:inline">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span className="hidden sm:inline">Copy CSS</span>
            </>
          )}
        </Button>

        <Button variant="ghost" size="sm" onClick={toggleExport}>
          Export
        </Button>

        <Button variant="ghost" size="sm" onClick={handleShare} aria-label="Share pattern">
          {copied === 'shared' || copied === 'share' ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Share2 className="h-4 w-4" />
          )}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={openQr}
          aria-label="Show QR code"
          className="hidden sm:inline-flex"
        >
          <QrCode className="h-4 w-4" />
        </Button>

        <span
          role="status"
          aria-live="polite"
          className={`text-xs sm:text-sm ${
            statusFailed ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          {statusMessage}
        </span>
      </div>

      <QrModal
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        link={qrLink}
        title={patternTitle(currentPattern)}
      />
    </header>
  );
}
