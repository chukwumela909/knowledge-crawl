'use client';

import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon, PlusIcon, TrashIcon } from 'lucide-react';

export interface ScrapeOptions {
  selectors: string[];
}

export const DEFAULT_SCRAPE_OPTIONS: ScrapeOptions = {
  selectors: [''],
};

interface ScrapeConfigProps {
  options: ScrapeOptions;
  onChange: (options: ScrapeOptions) => void;
}

export default function ScrapeConfig({ options, onChange }: ScrapeConfigProps) {
  const [expanded, setExpanded] = useState(true);

  const updateSelector = (index: number, value: string) => {
    const next = [...options.selectors];
    next[index] = value;
    onChange({ selectors: next });
  };

  const addSelector = () => {
    onChange({ selectors: [...options.selectors, ''] });
  };

  const removeSelector = (index: number) => {
    if (options.selectors.length <= 1) return;
    onChange({ selectors: options.selectors.filter((_, i) => i !== index) });
  };

  const inputClass = "w-full px-3 py-2 bg-[var(--color-braun-screen)] text-[var(--color-lcd-text)] rounded-lg border border-black/50 shadow-[var(--shadow-screen-inset)] text-xs tracking-wider focus:outline-none placeholder-[var(--color-lcd-text)]/20";
  const labelClass = "text-[9px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest";

  return (
    <div className="w-full relative z-10">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-[10px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest hover:text-[var(--color-braun-black)] transition-colors"
      >
        Scrape Selectors
        {expanded ? <ChevronUpIcon size={12} /> : <ChevronDownIcon size={12} />}
      </button>

      {expanded && (
        <div className="mt-3 p-4 bg-[var(--color-braun-casing-dark)] rounded-xl border border-black/5 shadow-inner flex flex-col gap-3">
          <label className={labelClass}>CSS Selectors</label>

          {options.selectors.map((sel, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="h1, .article-body, #content"
                value={sel}
                onChange={(e) => updateSelector(i, e.target.value)}
                className={inputClass}
              />
              <button
                onClick={() => removeSelector(i)}
                disabled={options.selectors.length <= 1}
                className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-[var(--color-braun-casing)] border-t border-l border-white/40 text-[var(--color-braun-gray)] hover:bg-[var(--color-braun-red)] hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <TrashIcon size={12} />
              </button>
            </div>
          ))}

          <button
            onClick={addSelector}
            className="flex items-center gap-1.5 text-[10px] font-bold text-[var(--color-braun-orange)] uppercase tracking-widest hover:opacity-70 transition-opacity self-start"
          >
            <PlusIcon size={12} />
            Add Selector
          </button>
        </div>
      )}
    </div>
  );
}
