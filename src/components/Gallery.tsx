'use client';

import { useEffect, useState } from 'react';
import { Button } from './ui/Button';
import { usePatternContext } from '@/context/PatternContext';
import {
  addToGallery,
  generateThumbnail,
  getGallery,
  removeFromGallery,
  toggleFavorite,
} from '@/lib/storage';
import { getPattern } from '@/lib/patterns';
import { normalizeBackground } from '@/lib/background';
import { GalleryItem } from '@/types/pattern';
import { Heart, Trash2, X } from 'lucide-react';

interface GalleryProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Gallery({ isOpen, onClose }: GalleryProps) {
  const { state, setParams, setPattern, setBackground } = usePatternContext();
  const [items, setItems] = useState<GalleryItem[]>([]);

  useEffect(() => {
    if (isOpen) setItems(getGallery());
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
    onClose();
  };

  const handleSaveCurrent = () => {
    addToGallery({
      patternId: state.currentPattern,
      params: state.params,
      backgroundColor: state.backgroundColor,
      thumbnail: generateThumbnail(state.currentPattern, state.params, 64, state.backgroundColor),
      favorite: false,
    });
    setItems(getGallery());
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
