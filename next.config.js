/** @type {import('next').NextConfig} */
// GitHub Pages serves a project site from /<repo>, so the build takes a base
// path. A local build and the dev server leave it empty. A value without a
// leading slash gets one, which is handy in shells that rewrite such paths.
const raw = process.env.NEXT_PUBLIC_BASE_PATH || '';
const basePath = raw && !raw.startsWith('/') ? `/${raw}` : raw;

const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  basePath,
  assetPrefix: basePath || undefined,
};

module.exports = nextConfig;
