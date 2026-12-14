'use client';

import { usePatternContext } from '@/context/PatternContext';
import { patterns, patternOrder } from '@/lib/patterns';

export function PatternSelector() {
  const { state, setPattern } = usePatternContext();
  const { currentPattern } = state;

  return (
    <div className="border-b border-gray-200 p-4 dark:border-gray-700">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
        Patterns
      </h3>
      <div className="grid grid-cols-5 gap-2">
        {patternOrder.map((patternId) => {
          const pattern = patterns[patternId];
          const isActive = currentPattern === patternId;
          return (
            <button
              key={patternId}
              type="button"
              onClick={() => setPattern(patternId)}
              aria-pressed={isActive}
              className="group flex flex-col items-center gap-1 rounded-lg p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              <span
                className={`block h-12 w-full overflow-hidden rounded-md border-2 ${
                  isActive
                    ? 'border-primary-500'
                    : 'border-gray-200 group-hover:border-gray-300 dark:border-gray-700'
                }`}
              >
                <img
                  src={pattern.thumbnail}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </span>
              <span
                className={`w-full truncate text-center text-[11px] font-medium ${
                  isActive
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                {pattern.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}