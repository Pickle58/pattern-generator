import type { Metadata, Viewport } from 'next';
import { Providers } from './providers';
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
 * The site's public address. Share links need full URLs for their preview
 * image, and the app lives under a base path on GitHub Pages, so the address
 * is written out here.
 */
const siteUrl = 'https://pickle58.github.io/pattern-generator/';
const title = 'Seamless SVG Pattern Generator';
const description =
  'Create seamless SVG patterns for backgrounds and textures. Export an optimized SVG or a CSS background.';
// The version tag makes the chat apps fetch the picture again after a change.
const previewImage = `${siteUrl}preview.png?v=2`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
  // A link pasted into chat or a message shows this card.
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: title,
    title,
    description,
    images: [
      {
        url: previewImage,
        width: 1200,
        height: 630,
        alt: 'The headline Seamless SVG Pattern Generator over a seamless pattern of blue arcs on navy',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [previewImage],
  },
};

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
