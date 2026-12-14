'use client';

import { useEffect, useRef } from 'react';
import { Toolbar } from '@/components/Toolbar';
import { PatternSelector } from '@/components/PatternSelector';
import { ControlsPanel } from '@/components/ControlsPanel';
import { PatternCanvas } from '@/components/PatternCanvas';
import { Gallery } from '@/components/Gallery';
import { ExportModal } from '@/components/ExportModal';
import { usePatternContext } from '@/context/PatternContext';
import { saveSettings } from '@/lib/storage';

export default function Home() {
  const { state, toggleGallery, toggleExport, toggleTiled, randomize } = usePatternContext();
  const { darkMode, galleryOpen, exportOpen, tileSize, showTiled, backgroundColor } = state;

  // Refs must be declared before the effects below that use them.
  const themeReady = useRef(false);
  const settingsLoaded = useRef(false);

  // The inline script in layout.tsx sets the class from the saved setting
  // before the first paint. This first run still holds the default, light
  // value, so skip it, or it would remove that class before hydration lands.
  useEffect(() => {
    if (!themeReady.current) {
      themeReady.current = true;
      return;
    }
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // This effect runs before the saved settings are read.
  // Saving then would overwrite them with the defaults.
  useEffect(() => {
    if (!settingsLoaded.current) {
      settingsLoaded.current = true;
      return;
    }
    saveSettings({ darkMode, tileSize, showTiled, backgroundColor });
  }, [darkMode, tileSize, showTiled, backgroundColor]);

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

      if (e.key === 'r' || e.key === 'R') randomize();
      if (e.key === ' ') {
        e.preventDefault();
        toggleTiled();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [randomize, toggleTiled]);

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
