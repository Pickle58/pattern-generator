'use client';

import { useEffect } from 'react';
import { Toolbar } from '@/components/Toolbar';
import { PatternSelector } from '@/components/PatternSelector';
import { ControlsPanel } from '@/components/ControlsPanel';
import { PatternCanvas } from '@/components/PatternCanvas';
import { Gallery } from '@/components/Gallery';
import { ExportModal } from '@/components/ExportModal';
import { usePatternContext } from '@/context/PatternContext';
import { saveSettings } from '@/lib/storage';

/**
 * The tool screen. The root page and every pattern page render it.
 * The address tells it which pattern to open.
 */
export function PatternApp() {
  const { state, toggleGallery, toggleExport, toggleTiled, randomize, undo, redo } =
    usePatternContext();
  const { hydrated, darkMode, galleryOpen, exportOpen, tileSize, showTiled, backgroundColor } =
    state;

  // The inline script in layout.tsx sets the class from the saved setting
  // before the first paint. Until the saved state is read, this effect would
  // only remove that class, so it waits for `hydrated`.
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle('dark', darkMode);
  }, [hydrated, darkMode]);

  // Saving before the saved settings are read would overwrite them with the defaults.
  useEffect(() => {
    if (!hydrated) return;
    saveSettings({ darkMode, tileSize, showTiled, backgroundColor });
  }, [hydrated, darkMode, tileSize, showTiled, backgroundColor]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (typing) return;

      const modifier = e.ctrlKey || e.metaKey;
      if (modifier && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (modifier && (e.key === 'y' || e.key === 'Y')) {
        e.preventDefault();
        redo();
        return;
      }

      // A key with Ctrl, Cmd or Alt belongs to the browser or the system,
      // so Ctrl+R can reload the page without randomizing first.
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'r' || e.key === 'R') randomize();
      // A focused button uses Space to activate itself, so leave that key alone.
      if (e.key === ' ' && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        toggleTiled();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [randomize, toggleTiled, undo, redo]);

  return (
    <div className="flex min-h-screen flex-col">
      <Toolbar />

      <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        <aside className="flex max-h-[55vh] w-full flex-col overflow-y-auto border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900 lg:max-h-none lg:w-80 lg:flex-shrink-0 lg:overflow-visible lg:border-b-0 lg:border-r xl:w-96">
          <PatternSelector />
          <ControlsPanel />
        </aside>

        <main className="order-first flex flex-1 items-start justify-center overflow-auto p-4 sm:p-6 lg:order-none lg:p-8">
          <PatternCanvas className="max-h-full" />
        </main>
      </div>

      <Gallery isOpen={galleryOpen} onClose={toggleGallery} />
      <ExportModal isOpen={exportOpen} onClose={toggleExport} />
    </div>
  );
}
