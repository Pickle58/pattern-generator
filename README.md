# Seamless SVG Pattern Generator

A beautiful, interactive tool for creating seamless, tileable SVG patterns. Built with Next.js 14, TypeScript, and Tailwind CSS.

**Live app: [pickle58.github.io/pattern-generator](https://pickle58.github.io/pattern-generator/)**

## Features

- **9 Pattern Types**: Grid, Dots, Bricks, Stripes, Waves, Truchet, Confetti, Hexagons, Noise
- **Live Preview**: Real-time 3×3 tiled preview with single-tile toggle
- **Dynamic Controls**: Auto-generated from Zod schemas (sliders, color pickers, toggles, number inputs)
- **Shareable URLs**: Every pattern has its own page at `/pattern/<id>/`, with its own title, description and card picture, so a share link shows that pattern in a chat app. The Share button opens the phone's share sheet when the browser has one, with the page title and the pattern page link in its text. When the browser can share files, it also sends a card picture made from the current colour, tile size and background, so the picture matches the link. When there is no share sheet, or it fails, it copies the link. On a desktop, the QR button shows a code for the current pattern page, so a phone can open the same link. The address bar holds the pattern, its params, its tile size and its background colour, so a reload keeps your work and a copied link opens the same pattern at the same scale. An old link that holds `type` in the query moves to the pattern page on load. The link preview on a static host still uses the fixed pattern card, because GitHub Pages cannot make new share tags for each set of link settings
- **Background colour**: Transparent by default. Pick a colour to get a finished image, and it goes into the preview, the SVG, the CSS (as a `background-color` line) and the PNG
- **Saved with the pattern**: A gallery item keeps its background colour and its tile size, so restoring it brings both back. Items saved before these fields existed restore as transparent, and keep the current tile size
- **Export Options**:
  - Optimized SVG (built-in minifier)
  - CSS `background-image` with data URI
  - PNG image at 512, 1024, 2048 or 4096 px
- **Gallery**: Save favorites, browse history (persisted in localStorage)
- **Gallery backup**: Export the gallery to a JSON file, and import it again after clearing site data or on another browser. The file holds the patterns and their settings. Each picture is made again on import, so the file stays small. A file with a bad entry, or a pattern this app does not know, is skipped and reported.
- **Dark Mode**: A manual toggle, saved with your settings. A short script in the page head applies the saved choice before the first paint, so a dark-mode load does not start white
- **Responsive**: Works on mobile, tablet, desktop
- **Lock a control**: Each control has a small lock. A locked control keeps its value when you randomize, so a colour you like survives. Locking is for the current visit, not saved with your settings
- **Undo and redo**: A randomize, a reset or a fast slider drag can be undone. A quick drag counts as one step, and the history keeps 50 steps
- **Keyboard Shortcuts**: `R` = Randomize, `Space` = Toggle tiled view, `Ctrl/Cmd+Z` = Undo, `Ctrl/Cmd+Shift+Z` = Redo

## Patterns

| Pattern      | Description                   | Parameters                                                                                                                                                                                                                                                                               |
| ------------ | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Grid**     | Horizontal/vertical lines     | Spacing (snaps so it divides the tile), stroke width, color, show horizontal/vertical                                                                                                                                                                                                    |
| **Dots**     | Circular dots in grid         | Radius, spacing (snaps so it divides the tile), offset X/Y, color, stagger. A dot that crosses a tile edge is also drawn on the opposite side, so the repeat has no half dots. Stagger uses an even number of rows, so the rows keep alternating across the seam.                        |
| **Bricks**   | Offset rows of rectangles     | Brick width, brick height, gap, color, stagger. Both pitches snap so they divide the tile. Stagger uses an even number of rows, the same rule as Dots, so the rows keep alternating across the seam.                                                                                     |
| **Stripes**  | Diagonal stripes              | Width, gap, color, direction (upward slant, or downward slant). The stripe period snaps so it divides the tile, so the stripes run on across the seam.                                                                                                                                   |
| **Waves**    | Layered sine waves            | Amplitude, frequency in whole waves per tile, phase, color, layers, stroke width                                                                                                                                                                                                         |
| **Truchet**  | Quarter circles in a grid     | Cell size (snaps so it divides the tile), stroke width, color, seed. Each cell holds two quarter circles that end on the cell edge midpoints, so the neighbours join whichever way a cell falls. The seed picks the arrangement, so the picture is fixed and the tile is a plain repeat. |
| **Confetti** | Scattered dots                | Count, radius, color, seed. A small seeded random function gives every dot its place, so the tile is the same on every visit. A dot that reaches an edge is also drawn on the edge opposite, and a dot near a corner is drawn in the corner opposite, so the repeat has no cut dots. |
| **Hexagons** | Regular tessellating hexagons | Size, stroke width, fill/stroke, color, gap. The pattern sets its own repeat (2 columns wide), so Size is exactly what you see. A regular hexagon joins its neighbours at one angle only, so there is no rotation control.                                                               |
| **Noise**    | Procedural noise texture      | Scale, octaves, threshold (0.05 to 1), color1, color2, seed                                                                                                                                                                                                                              |

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, or pnpm

### Installation

```bash
cd pattern-generator
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Tests

```bash
npm test
```

The tests check the seam rules: grid spacing divides the tile, the dots have no part dots at the edges (also with large radii, offsets and stagger), the stagger rows alternate across the seam, the bricks repeat across every edge and alternate in rows, the Truchet arcs end on the cell edge midpoints and stay in their cell, the confetti tile holds every dot of its sheet and the seeded random function repeats, the hexagons keep their picked size and repeat across every edge, the noise keeps the settings that make it stitch, the stripes look the same one tile away in both directions, and the waves start and end at the same height. They also check that a wrong page leads to the tool and keeps the settings of a share link, that a copy the browser refuses says it did not copy, that a failed copy never says it copied, that the share card picture is a 1200x630 PNG, that each pattern has its own 1200x630 card picture with its own address mark, that the picture address carries a mark of the picture so a new card gets a new address, that the page names it in both sets of share tags, with the picture type, the page language and a Twitter image description of its own. They check that each pattern page has its own path, title, description, short description and card picture, that a pattern page opens its pattern with the settings from the query, and that an old link keeps only its settings on the pattern page. They check that the icon links carry the site path, and that the home-screen icon is a 180x180 PNG. They check that a share link points at the pattern page, keeps the background colour and the tile size, leaves out the settings that match the defaults, still opens an old link that holds every setting, opens a link with only a pattern name at that pattern's defaults, and drops a bad value, that a gallery file keeps its patterns and sizes, skips bad entries and stops at the gallery limit of 20, that undo groups a fast drag into one step, keeps 50 steps and clears redo after a new edit, and that randomize keeps every locked control. They also check that the Share button uses the share sheet when there is one, that the share text holds the page title and the pattern page link, that a closed sheet does nothing more, that a missing or failed share sheet copies the link, and that the QR view uses the pattern page link. They check that the live tags of every pattern page match the tags this build sends, and that a wrong title, share tag or card picture mark is caught. `npm run build` runs them first, so a broken seam stops the build. The GitHub Actions workflow in `.github/workflows/test.yml` runs `npm test` on every push and pull request.

### Preview Card Image

```bash
npm run build:preview
```

Redraws `public/preview.png`, the default picture a chat app shows for a share link, `public/preview-<id>.png`, one picture for each pattern, and `public/apple-touch-icon.png`, the 180x180 home-screen icon on an iPhone. The script is `scripts/build-preview-image.ts`. It draws the patterns with the app's own SVG code, adds the app mark and the headline, at 1200x630. The drawing code is `src/lib/cardPicture.ts`, which the Share button also uses to draw a card from the current colour, tile size and background. Each static pattern card uses a fixed sample setting for that pattern. The subline is the page description from `src/lib/siteText.ts`, so the picture and the share tags say the same words. The icon links come from the site address, so they stay on the site path. A change needs a run, and the new files go in the same commit.

### Live Page Check

```bash
npm run check:live
```

Checks the live root page and all 9 pattern pages after a deploy. It compares each live page title, description and share tags with the tags this build sends. It also loads each card picture and compares its bytes with the local file, so a stale card picture or an old version mark fails. The check tries a few times while the new deploy reaches the site. The `Check live pages` job in `.github/workflows/pages.yml` runs it after every deploy, and the workflow fails when the live pages are wrong.

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run start
```

## Project Structure

```
public/
├── apple-touch-icon.png # Home-screen icon for iPhone
├── favicon.svg          # Browser tab icon
├── preview.png          # Default preview image for share links
├── preview-<id>.png     # Preview image for one pattern
scripts/
├── build-preview-image.ts  # Draws the card pictures and the home-screen icon
└── check-live.ts           # Checks the live pages and card pictures after a deploy
src/
├── app/
│   ├── layout.tsx       # Root layout with metadata
│   ├── not-found.tsx    # Wrong or old link page
│   ├── page.tsx         # Root page
│   ├── pattern/
│   │   └── [id]/
│   │       └── page.tsx # Static page for one pattern
│   ├── globals.css      # Global styles + Tailwind
│   └── providers.tsx    # Context providers
├── components/
│   ├── PatternApp.tsx       # Tool screen, used by the root and pattern pages
│   ├── QrModal.tsx          # QR code for the pattern page link
│   ├── PatternCanvas.tsx    # SVG preview with tiling
│   ├── ControlsPanel.tsx    # Dynamic parameter controls
│   ├── ControlField.tsx     # Individual control renderer
│   ├── PatternSelector.tsx  # Pattern type picker
│   ├── Toolbar.tsx          # Top bar with actions
│   ├── ExportModal.tsx      # Export dialog
│   ├── Gallery.tsx          # Saved patterns sidebar
│   └── ui/                  # Reusable UI components
├── context/
│   └── PatternContext.tsx   # Global state (reducer + context)
├── hooks/
│   ├── usePatternState.ts   # Pattern state logic
│   ├── useLocalStorage.ts   # localStorage sync
│   └── useDebounce.ts       # Debounce/throttle utilities
├── lib/
│   ├── patterns/            # Pattern implementations
│   │   ├── index.ts         # Registry
│   │   ├── grid.tsx
│   │   ├── dots.tsx
│   │   ├── bricks.tsx
│   │   ├── stripes.tsx
│   │   ├── waves.tsx
│   │   ├── truchet.tsx
│   │   ├── confetti.tsx
│   │   ├── hexagons.tsx
│   │   ├── noise.tsx
│   │   ├── spacing.ts       # Slider value to drawn spacing
│   │   └── hexGeometry.ts   # One honeycomb tile
│   ├── schemas.ts           # Zod validation schemas
│   ├── background.ts        # Background colour helpers
│   ├── export.ts            # SVG/CSS export utilities
│   ├── random.ts            # Seeded random function
│   ├── storage.ts           # localStorage helpers
│   ├── url.ts               # URL encoding/decoding
│   ├── shareAction.ts       # Share sheet call with copy fallback
│   ├── shareCardFile.ts     # Card picture file for the current settings
│   ├── cardPicture.ts       # Card picture drawing for the app and build script
│   ├── patternPages.ts      # Pattern page paths, titles and descriptions
│   └── utils.ts             # Shared utilities
└── types/
    └── pattern.ts           # TypeScript types
```

## Adding New Patterns

1. Create a new file in `src/lib/patterns/` (e.g., `stripes.ts`)
2. Export a `render` function and `thumbnail` string
3. Add a Zod schema in `src/lib/schemas.ts`
4. Register in `src/lib/patterns/index.ts`
5. Add to `patternOrder` array

## Tech Stack

- **Framework**: Next.js 14 (App Router, Static Export)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **SVG Optimization**: built-in minifier (no extra dependency)
- **QR code**: qrcode.react
- **Icons**: Lucide React
- **State**: React Context + useReducer

## Deployment

### Vercel (Recommended)

```bash
npm i -g vercel
vercel deploy
```

### Static Export (Any Host)

The app is configured for `output: 'export'`. After `npm run build`, deploy the `out/` folder to Netlify, Cloudflare Pages, GitHub Pages, etc.

## License

MIT
