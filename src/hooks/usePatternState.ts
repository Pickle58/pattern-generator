import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { AppState, AppAction, PatternId, PatternSnapshot, ParamValues } from '../types/pattern';
import { HISTORY_LIMIT, recordStep } from '../lib/history';
import { getDefaultParams, patterns, sanitizeParams } from '../lib/patterns';
import { fixVisibility, randomizeParams } from '../lib/utils';
import { keptShareSearch, shareSearch, updateUrl } from '../lib/url';
import { hydratePayload } from '../lib/hydrate';
import { basePath } from '../lib/basePath';
import { patternPath, patternTitle, routePattern } from '../lib/patternPages';
import { getSettings } from '../lib/storage';
import { TRANSPARENT_BACKGROUND, normalizeBackground } from '../lib/background';
import { DEFAULT_TILE_SIZE } from '../lib/tileSize';

function snapshot(state: AppState): PatternSnapshot {
  return {
    currentPattern: state.currentPattern,
    params: state.params,
    tileSize: state.tileSize,
    backgroundColor: state.backgroundColor,
  };
}

/** The history fields for one edit, so an undo can bring the settings back. */
function withStep(state: AppState, key: string, at: number) {
  const step = recordStep(state.history, state.future, snapshot(state), key, at, state.lastEdit);
  return { history: step.past, future: step.future, lastEdit: step.last };
}

export function patternReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PATTERN':
      return {
        ...state,
        ...withStep(state, 'pattern', action.at),
        currentPattern: action.payload,
        params: getDefaultParams(action.payload),
      };
    case 'SET_PARAM':
      return {
        ...state,
        ...withStep(state, `param:${action.payload.key}`, action.at),
        params: { ...state.params, [action.payload.key]: action.payload.value },
      };
    case 'SET_PARAMS':
      return { ...state, ...withStep(state, 'params', action.at), params: action.payload };
    case 'SET_TILE_SIZE':
      return { ...state, ...withStep(state, 'tile', action.at), tileSize: action.payload };
    case 'SET_BACKGROUND':
      // Kept as typed: the picker needs partial text. Drawing normalizes it.
      return {
        ...state,
        ...withStep(state, 'background', action.at),
        backgroundColor: action.payload,
      };
    case 'UNDO': {
      const previous = state.history[state.history.length - 1];
      if (!previous) return state;
      return {
        ...state,
        ...previous,
        history: state.history.slice(0, -1),
        future: [snapshot(state), ...state.future].slice(0, HISTORY_LIMIT),
        lastEdit: null,
      };
    }
    case 'REDO': {
      const next = state.future[0];
      if (!next) return state;
      return {
        ...state,
        ...next,
        history: [...state.history, snapshot(state)].slice(-HISTORY_LIMIT),
        future: state.future.slice(1),
        lastEdit: null,
      };
    }
    case 'TOGGLE_TILED':
      return { ...state, showTiled: !state.showTiled };
    case 'TOGGLE_DARK_MODE':
      return { ...state, darkMode: !state.darkMode };
    case 'TOGGLE_GALLERY':
      return { ...state, galleryOpen: !state.galleryOpen };
    case 'TOGGLE_EXPORT':
      return { ...state, exportOpen: !state.exportOpen };
    case 'RANDOMIZE_PARAMS': {
      const params = { ...(randomizeParams(state.currentPattern) as ParamValues) };
      // A locked control keeps its value, so a colour you like survives.
      for (const key of state.locked) {
        if (key in state.params) params[key] = state.params[key];
      }
      // The locked values can hide the pattern, so check the final result.
      fixVisibility(params, state.locked);
      return { ...state, ...withStep(state, 'params', action.at), params };
    }
    case 'TOGGLE_LOCK':
      return {
        ...state,
        locked: state.locked.includes(action.key)
          ? state.locked.filter((key) => key !== action.key)
          : [...state.locked, action.key],
      };
    case 'RESET_PARAMS':
      return {
        ...state,
        ...withStep(state, 'params', action.at),
        params: getDefaultParams(state.currentPattern),
      };
    case 'LOAD_FROM_URL':
      return {
        ...state,
        currentPattern: action.payload.patternId,
        params: sanitizeParams(action.payload.patternId, action.payload.params),
      };
    case 'HYDRATE': {
      const { tileSize, showTiled, darkMode, backgroundColor, patternId, params } = action.payload;
      const next: AppState = { ...state };
      if (typeof tileSize === 'number') next.tileSize = tileSize;
      if (typeof backgroundColor === 'string')
        next.backgroundColor = normalizeBackground(backgroundColor);
      if (typeof showTiled === 'boolean') next.showTiled = showTiled;
      if (typeof darkMode === 'boolean') next.darkMode = darkMode;
      if (patternId && patterns[patternId]) {
        next.currentPattern = patternId;
        // Share links are untrusted: every field is checked by its schema.
        // A link that holds only the pattern name opens it with its defaults.
        next.params = sanitizeParams(patternId, params);
      }
      // The effects below run once the real settings are in place.
      // A fresh page starts with an empty history.
      return { ...next, hydrated: true, history: [], future: [], lastEdit: null };
    }
    default:
      return state;
  }
}

export const initialState: AppState = {
  hydrated: false,
  currentPattern: 'grid',
  params: getDefaultParams('grid'),
  tileSize: DEFAULT_TILE_SIZE,
  backgroundColor: TRANSPARENT_BACKGROUND,
  showTiled: true,
  darkMode: false,
  galleryOpen: false,
  exportOpen: false,
  history: [],
  future: [],
  lastEdit: null,
  locked: [],
};

export function usePatternState() {
  const [state, dispatch] = useReducer(patternReducer, initialState);

  // Read the URL and saved settings after hydration, so the server HTML matches.
  const hydrated = useRef(false);
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    const search = window.location.search;
    const routeId = routePattern(window.location.pathname, basePath);
    dispatch({ type: 'HYDRATE', payload: hydratePayload(search, getSettings(), routeId) });

    // An old link holds the pattern name in the query. Point it at the pattern
    // page, so a later share shows that pattern's card.
    const query = new URLSearchParams(search);
    const oldType = query.get('type');
    const target =
      routeId ?? (oldType && patterns[oldType] ? (oldType as PatternId) : null);
    if (target && (routeId === null || query.has('type'))) {
      window.history.replaceState(
        {},
        '',
        `${patternPath(target, basePath)}${keptShareSearch(search)}`
      );
      document.title = patternTitle(target);
    }
  }, []);

  // Keep the address bar in step, so a reload keeps the pattern.
  const urlReady = useRef(false);
  useEffect(() => {
    if (!urlReady.current) {
      urlReady.current = true;
      return;
    }
    // A fast drag fires many changes. Write once the values settle.
    const id = window.setTimeout(() => {
      updateUrl(state.currentPattern, state.params, state.backgroundColor, state.tileSize);
      document.title = patternTitle(state.currentPattern);
    }, 300);
    return () => window.clearTimeout(id);
  }, [state.currentPattern, state.params, state.backgroundColor, state.tileSize]);

  // `at` groups a fast drag into one undo step.
  const setPattern = useCallback((patternId: PatternId) => {
    dispatch({ type: 'SET_PATTERN', payload: patternId, at: Date.now() });
  }, []);
  const setParam = useCallback((key: string, value: string | number | boolean) => {
    dispatch({ type: 'SET_PARAM', payload: { key, value }, at: Date.now() });
  }, []);
  const setParams = useCallback((params: ParamValues) => {
    dispatch({ type: 'SET_PARAMS', payload: params, at: Date.now() });
  }, []);
  const setTileSize = useCallback((size: number) => {
    dispatch({ type: 'SET_TILE_SIZE', payload: size, at: Date.now() });
  }, []);
  const setBackground = useCallback((color: string) => {
    dispatch({ type: 'SET_BACKGROUND', payload: color, at: Date.now() });
  }, []);
  const undo = useCallback(() => dispatch({ type: 'UNDO' }), []);
  const redo = useCallback(() => dispatch({ type: 'REDO' }), []);
  const toggleLock = useCallback((key: string) => dispatch({ type: 'TOGGLE_LOCK', key }), []);
  const toggleTiled = useCallback(() => dispatch({ type: 'TOGGLE_TILED' }), []);
  const toggleDarkMode = useCallback(() => dispatch({ type: 'TOGGLE_DARK_MODE' }), []);
  const toggleGallery = useCallback(() => dispatch({ type: 'TOGGLE_GALLERY' }), []);
  const toggleExport = useCallback(() => dispatch({ type: 'TOGGLE_EXPORT' }), []);
  const randomize = useCallback(() => dispatch({ type: 'RANDOMIZE_PARAMS', at: Date.now() }), []);
  const resetParams = useCallback(() => dispatch({ type: 'RESET_PARAMS', at: Date.now() }), []);

  const shareUrl = useMemo(
    () => shareSearch(state.currentPattern, state.params, state.backgroundColor, state.tileSize),
    [state.currentPattern, state.params, state.backgroundColor, state.tileSize]
  );

  return {
    state,
    setPattern,
    setParam,
    setParams,
    setTileSize,
    setBackground,
    toggleTiled,
    toggleDarkMode,
    toggleGallery,
    toggleExport,
    randomize,
    resetParams,
    undo,
    redo,
    toggleLock,
    canUndo: state.history.length > 0,
    canRedo: state.future.length > 0,
    shareUrl,
  };
}
