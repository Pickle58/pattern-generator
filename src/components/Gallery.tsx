'use client';

import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Button } from './ui/Button';
import { usePatternContext } from '@/context/PatternContext';
import {
  addToGallery,
  generateThumbnail,
  getGallery,
  removeFromGallery,
  saveGallery,
  toggleFavorite,
} from '@/lib/storage';
import { getPattern } from '@/lib/patterns';
import { normalizeBackground } from '@/lib/background';
import { buildGalleryFile, mergeGallery, parseGalleryFile } from '@/lib/galleryFile';
import { downloadFile } from '@/lib/export';
import { GalleryItem } from '@/types/pattern';
import { Download, Heart, Trash2, Upload, X } from 'lucide-react';

interface GalleryProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Gallery({ isOpen, onClose }: GalleryProps) {
  const { state, setParams, setPattern, setBackground, setTileSize } = usePatternContext();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setItems(getGallery());
      setMessage('');
    }
  }, [isOpen]);

  useEffect(() => {
    const refresh = () => setItems(getGallery());
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  const handleRestore = (item: GalleryItem) => {
    setPattern(item.patternId);
    setParams(item.params);
    // Items saved before this field existed restore as transparent.
    setBackground(normalizeBackground(item.backgroundColor));
    // Items saved before this field existed keep the current tile size.
    if (item.tileSize) setTileSize(item.tileSize);
    onClose();
  };

  const handleSaveCurrent = () => {
    addToGallery({
      patternId: state.currentPattern,
      params: state.params,
      backgroundColor: state.backgroundColor,
      tileSize: state.tileSize,
      thumbnail: generateThumbnail(state.currentPattern, state.params, 64, state.backgroundColor),
      favorite: false,
    });
    setItems(getGallery());
  };

  const handleExport = () => {
    const saved = getGallery();
    if (saved.length === 0) {
      setMessage('There are no patterns to export.');
      return;
    }
    downloadFile(buildGalleryFile(saved), 'pattern-gallery.json', 'application/json');
    setMessage(`Exported ${saved.length} pattern${saved.length === 1 ? '' : 's'}.`);
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > 2_000_000) {
      setMessage('That file is too big. Pick a gallery file under 2 MB.');
      return;
    }

    const result = parseGalleryFile(await file.text());
    if (result.error) {
      setMessage(result.error);
      return;
    }

    // The picture comes from this app, never from the file.
    const incoming = result.items.map((item) => ({
      ...item,
      thumbnail: generateThumbnail(item.patternId, item.params, 64, item.backgroundColor),
    }));
    const { items: merged, added } = mergeGallery(getGallery(), incoming);

    saveGallery(merged);
    setItems(merged);

    const parts = [
      added === 0
        ? 'Every pattern in the file is already in the gallery.'
        : `Imported ${added} pattern${added === 1 ? '' : 's'}.`,
    ];
    if (result.skipped > 0) {
      parts.push(`Skipped ${result.skipped} bad ${result.skipped === 1 ? 'entry' : 'entries'}.`);
    }
    setMessage(parts.join(' '));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
      <aside className="flex h-full w-full max-w-sm flex-col bg-white shadow-xl dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Gallery</h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close gallery">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="border-b border-gray-200 p-4 dark:border-gray-700">
          <Button variant="primary" size="sm" className="w-full" onClick={handleSaveCurrent}>
            <Heart className="mr-1 h-4 w-4" />
            Save Current Pattern
          </Button>

          <div className="mt-2 flex gap-2">
            <Button variant="secondary" size="sm" className="flex-1" onClick={handleExport}>
              <Download className="h-4 w-4" />
              Export
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              Import
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleImport}
          />

          {message && (
            <p aria-live="polite" className="mt-2 text-xs text-gray-600 dark:text-gray-300">
              {message}
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="py-12 text-center text-gray-500 dark:text-gray-400">
              <Heart className="mx-auto mb-3 h-12 w-12 opacity-30" />
              <p className="text-sm">No saved patterns yet</p>
              <p className="mt-1 text-xs">Save a pattern to see it here.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const pattern = getPattern(item.patternId);
                return (
                  <li
                    key={item.id}
                    className="group relative flex cursor-pointer items-start gap-3 rounded-lg bg-gray-50 p-3 transition-colors hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700"
                    onClick={() => handleRestore(item)}
                  >
                    <img
                      src={item.thumbnail}
                      alt=""
                      className="h-16 w-16 flex-shrink-0 rounded-lg border border-gray-200 object-cover dark:border-gray-700"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                        {pattern?.name ?? item.patternId}
                      </p>
                      <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                        {new Date(item.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1"
                        aria-label={item.favorite ? 'Remove from favourites' : 'Add to favourites'}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(item.id);
                          setItems(getGallery());
                        }}
                      >
                        <Heart
                          className={`h-4 w-4 ${item.favorite ? 'fill-red-500 text-red-500' : ''}`}
                        />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1"
                        aria-label="Delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromGallery(item.id);
                          setItems(getGallery());
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
