import { z } from 'zod';

export const gridSchema = z.object({
  spacing: z.number().min(4).max(128).default(32),
  strokeWidth: z.number().min(0.5).max(8).default(1),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#3b82f6'),
  showHorizontal: z.boolean().default(true),
  showVertical: z.boolean().default(true),
});

export const dotsSchema = z.object({
  radius: z.number().min(1).max(64).default(8),
  spacing: z.number().min(8).max(128).default(32),
  offsetX: z.number().min(0).max(64).default(0),
  offsetY: z.number().min(0).max(64).default(0),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#3b82f6'),
  stagger: z.boolean().default(false),
});

export const wavesSchema = z.object({
  amplitude: z.number().min(1).max(64).default(16),
  // Whole waves per tile: a part wave cannot join at the seam.
  frequency: z.number().int().min(1).max(8).default(2),
  phase: z.number().min(0).max(360).default(0),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#3b82f6'),
  layers: z.number().min(1).max(5).default(3),
  strokeWidth: z.number().min(0.5).max(4).default(1.5),
});

export const bricksSchema = z.object({
  brickWidth: z.number().min(8).max(128).default(48),
  brickHeight: z.number().min(8).max(128).default(24),
  gap: z.number().min(0).max(16).default(3),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#3b82f6'),
  stagger: z.boolean().default(true),
});

export const confettiSchema = z.object({
  count: z.number().int().min(1).max(400).default(120),
  radius: z.number().min(0.5).max(16).default(3),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#3b82f6'),
  // The seed fixes where the dots fall, so the tile repeats exactly.
  seed: z.number().min(0).max(10000).default(1),
});

export const truchetSchema = z.object({
  cellSize: z.number().min(8).max(128).default(32),
  strokeWidth: z.number().min(0.5).max(8).default(2),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#3b82f6'),
  // The seed picks the fixed arrangement of the arcs.
  seed: z.number().min(0).max(10000).default(1),
});

export const stripesSchema = z.object({
  width: z.number().min(1).max(64).default(12),
  gap: z.number().min(0).max(64).default(12),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#3b82f6'),
  // True draws the stripes that slant up to the right, false down to the right.
  direction: z.boolean().default(true),
});

export const hexagonsSchema = z.object({
  size: z.number().min(8).max(128).default(28),
  strokeWidth: z.number().min(0).max(8).default(1),
  fill: z.boolean().default(false),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#3b82f6'),
  gap: z.number().min(0).max(16).default(2),
});

export const noiseSchema = z.object({
  scale: z.number().min(0.5).max(10).default(2),
  octaves: z.number().min(1).max(6).default(3),
  threshold: z.number().min(0.05).max(1).default(0.5),
  color1: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#1e3a8a'),
  color2: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#3b82f6'),
  seed: z.number().min(0).max(10000).default(42),
});

export const patternSchemas = {
  grid: gridSchema,
  dots: dotsSchema,
  bricks: bricksSchema,
  truchet: truchetSchema,
  confetti: confettiSchema,
  stripes: stripesSchema,
  waves: wavesSchema,
  hexagons: hexagonsSchema,
  noise: noiseSchema,
} as const;

export type GridParams = z.infer<typeof gridSchema>;
export type DotsParams = z.infer<typeof dotsSchema>;
export type BricksParams = z.infer<typeof bricksSchema>;
export type TruchetParams = z.infer<typeof truchetSchema>;
export type ConfettiParams = z.infer<typeof confettiSchema>;
export type StripesParams = z.infer<typeof stripesSchema>;
export type WavesParams = z.infer<typeof wavesSchema>;
export type HexagonsParams = z.infer<typeof hexagonsSchema>;
export type NoiseParams = z.infer<typeof noiseSchema>;

export type AllParams =
  | GridParams
  | DotsParams
  | BricksParams
  | TruchetParams
  | ConfettiParams
  | StripesParams
  | WavesParams
  | HexagonsParams
  | NoiseParams;
