import { z } from 'zod';

export type ParamValue = string | number | boolean;

export interface ParamValues {
  [key: string]: ParamValue;
}

export interface TileDimensions {
  width: number;
  height: number;
}

export interface PatternDefinition {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  params: z.ZodObject<any>;
  render: (params: any, tileSize: number) => React.ReactNode;
  /** Set this when the seamless repeat is not the square tile size. */
  getTileSize?: (params: any) => TileDimensions;
}

export type PatternId =
  | 'grid'
  | 'dots'
  | 'bricks'
  | 'stripes'
  | 'waves'
  | 'truchet'
  | 'confetti'
  | 'hexagons'
  | 'noise';

export interface GalleryItem {
  id: string;
  patternId: PatternId;
  params: ParamValues;
  /** Missing on items saved before the background setting existed. */
  backgroundColor?: string;
  /** Missing on items saved before the tile size was kept. */
  tileSize?: number;
  thumbnail: string;
  timestamp: number;
  favorite: boolean;
}

/** The pattern settings an undo brings back. */
export interface PatternSnapshot {
  currentPattern: PatternId;
  params: ParamValues;
  tileSize: number;
  backgroundColor: string;
}

export interface AppState {
  /** True once the saved settings and the link have been read. */
  hydrated: boolean;
  currentPattern: PatternId;
  params: ParamValues;
  tileSize: number;
  /** `transparent`, or a `#RRGGBB` colour drawn behind the pattern. */
  backgroundColor: string;
  showTiled: boolean;
  darkMode: boolean;
  galleryOpen: boolean;
  exportOpen: boolean;
  /** Older settings, oldest first. */
  history: PatternSnapshot[];
  /** Settings that an undo set aside, newest first. */
  future: PatternSnapshot[];
  /** The control that changed last, used to group a fast drag into one step. */
  lastEdit: { key: string; at: number } | null;
  /** Parameter keys that Randomize must not change. */
  locked: string[];
}

export type AppAction =
  | { type: 'SET_PATTERN'; payload: PatternId; at: number }
  | { type: 'SET_PARAM'; payload: { key: string; value: ParamValue }; at: number }
  | { type: 'SET_PARAMS'; payload: ParamValues; at: number }
  | { type: 'SET_TILE_SIZE'; payload: number; at: number }
  | { type: 'SET_BACKGROUND'; payload: string; at: number }
  | { type: 'TOGGLE_TILED' }
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'TOGGLE_GALLERY' }
  | { type: 'TOGGLE_EXPORT' }
  | { type: 'RANDOMIZE_PARAMS'; at: number }
  | { type: 'RESET_PARAMS'; at: number }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'TOGGLE_LOCK'; key: string }
  | { type: 'LOAD_FROM_URL'; payload: { patternId: PatternId; params: ParamValues } }
  | {
      type: 'HYDRATE';
      payload: {
        tileSize?: number;
        backgroundColor?: string;
        showTiled?: boolean;
        darkMode?: boolean;
        patternId?: PatternId;
        // A short link may hold the pattern name and no settings at all.
        params?: ParamValues | null;
      };
    };
