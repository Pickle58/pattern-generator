import type { Metadata, Viewport } from 'next';
import { Providers } from './providers';
import { pageMetadata } from '@/lib/metadata';
import { SETTINGS_KEY } from '@/lib/storageKeys';
import './globals.css';

/**
 * Put the saved dark setting on the page before the first paint.
 * Without this, the page draws in light colours and turns dark once React
 * starts, which shows a white flash to every dark-mode user. The script goes
 * in the head, so it runs before the browser paints anything.
 */
const darkModeScript = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  SETTINGS_KEY
)})||'null');if(s&&s.darkMode===true)document.documentElement.classList.add('dark')}catch(e){}`;

/**
 * The page tags, including the card a share link shows.
 * They live in a small module so a test can read them.
 */
export const metadata: Metadata = pageMetadata;

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: darkModeScript }} />
      </head>
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased dark:bg-gray-900 dark:text-gray-100">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
