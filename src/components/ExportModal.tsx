'use client';

import { useEffect, useState } from 'react';
import { Button } from './ui/Button';
import { usePatternContext } from '@/context/PatternContext';
import { getPatternTileSize } from '@/lib/patterns';
import {
  buildOptimizedSvg,
  copyToClipboard,
  downloadFile,
  generateCssBackground,
  generateTiledSvg,
  svgToPngBlob,
} from '@/lib/export';
import { Check, Copy, Download, X } from 'lucide-react';

const PNG_SIZES = [512, 1024, 2048, 4096];

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const { state } = usePatternContext();
  const { currentPattern, params, tileSize, backgroundColor } = state;
  const [copied, setCopied] = useState<'svg' | 'css' | null>(null);
  const [svgContent, setSvgContent] = useState('');
  const [cssContent, setCssContent] = useState('');
  const tile = getPatternTileSize(currentPattern, params, tileSize);
  const [pngSize, setPngSize] = useState(1024);
  const [pngBusy, setPngBusy] = useState(false);
  const [pngError, setPngError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const optimized = buildOptimizedSvg(currentPattern, params, tileSize, backgroundColor);
    setSvgContent(optimized);
    setCssContent(generateCssBackground(optimized, backgroundColor));
  }, [isOpen, currentPattern, params, tileSize, backgroundColor]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copy = async (kind: 'svg' | 'css') => {
    await copyToClipboard(kind === 'svg' ? svgContent : cssContent);
    setCopied(kind);
    setTimeout(() => setCopied(null), 2000);
  };

  const downloadSvg = () =>
    downloadFile(svgContent, `pattern-${currentPattern}.svg`, 'image/svg+xml');

  const downloadPng = async () => {
    setPngBusy(true);
    setPngError(null);
    try {
      const svg = generateTiledSvg(currentPattern, params, tileSize, pngSize, backgroundColor);
      const blob = await svgToPngBlob(svg, pngSize);
      downloadFile(blob, `pattern-${currentPattern}-${pngSize}.png`, 'image/png');
    } catch {
      setPngError('Could not make the PNG. Try again.');
    } finally {
      setPngBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-title"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700">
          <h2 id="export-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Export Pattern
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="max-h-[calc(90vh-140px)] overflow-y-auto p-4">
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Optimized SVG
            </label>
            <div className="relative">
              <textarea
                readOnly
                value={svgContent}
                className="h-48 w-full resize-none rounded-lg border border-gray-300 bg-gray-100 p-3 font-mono text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                spellCheck={false}
              />
              <div className="absolute right-2 top-2 flex gap-1">
                <Button variant="ghost" size="sm" onClick={downloadSvg} aria-label="Download SVG">
                  <Download className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => copy('svg')} aria-label="Copy SVG">
                  {copied === 'svg' ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              CSS Background
            </label>
            <div className="relative">
              <textarea
                readOnly
                value={cssContent}
                className="h-24 w-full resize-none rounded-lg border border-gray-300 bg-gray-100 p-3 font-mono text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                spellCheck={false}
              />
              <div className="absolute right-2 top-2">
                <Button variant="ghost" size="sm" onClick={() => copy('css')} aria-label="Copy CSS">
                  {copied === 'css' ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              Paste into a style block or a Tailwind arbitrary value.
            </p>
          </div>

          <div className="mt-6 border-t border-gray-200 pt-6 dark:border-gray-700">
            <label
              htmlFor="png-size"
              className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              PNG image
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <select
                id="png-size"
                value={pngSize}
                onChange={(e) => setPngSize(Number(e.target.value))}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              >
                {PNG_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size} × {size} px
                  </option>
                ))}
              </select>
              <Button variant="secondary" onClick={downloadPng} loading={pngBusy}>
                <Download className="mr-1 h-4 w-4" />
                Download PNG
              </Button>
            </div>
            {pngError && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{pngError}</p>}
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              The tile repeats every {tile.width}×{tile.height}px and fills the chosen image size.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 p-4 dark:border-gray-700">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" onClick={downloadSvg}>
            <Download className="mr-1 h-4 w-4" />
            Download SVG
          </Button>
        </div>
      </div>
    </div>
  );
}
