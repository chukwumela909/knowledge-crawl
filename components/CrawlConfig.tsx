'use client';

import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

export interface CrawlOptions {
  depth: number;
  limit: number;
  source: 'all' | 'sitemaps' | 'links';
  formats: ('html' | 'markdown' | 'json')[];
  render: boolean;
  includeExternalLinks: boolean;
  includeSubdomains: boolean;
  includePatterns: string;
  excludePatterns: string;
}

const DEFAULT_OPTIONS: CrawlOptions = {
  depth: 5,
  limit: 10,
  source: 'all',
  formats: ['markdown'],
  render: true,
  includeExternalLinks: false,
  includeSubdomains: false,
  includePatterns: '',
  excludePatterns: '',
};

interface CrawlConfigProps {
  options: CrawlOptions;
  onChange: (options: CrawlOptions) => void;
}

export { DEFAULT_OPTIONS };

export default function CrawlConfig({ options, onChange }: CrawlConfigProps) {
  const [expanded, setExpanded] = useState(false);

  const update = <K extends keyof CrawlOptions>(key: K, value: CrawlOptions[K]) => {
    onChange({ ...options, [key]: value });
  };

  const toggleFormat = (fmt: 'html' | 'markdown' | 'json') => {
    const current = options.formats;
    if (current.includes(fmt)) {
      if (current.length > 1) update('formats', current.filter(f => f !== fmt));
    } else {
      update('formats', [...current, fmt]);
    }
  };

  const inputClass = "w-full px-3 py-2 bg-[var(--color-braun-screen)] text-[var(--color-lcd-text)] rounded-lg border border-black/50 shadow-[var(--shadow-screen-inset)] text-xs tracking-wider focus:outline-none placeholder-[var(--color-lcd-text)]/20";
  const labelClass = "text-[9px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest";

  return (
    <div className="w-full relative z-10">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-[10px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest hover:text-[var(--color-braun-black)] transition-colors"
      >
        Crawl Settings
        {expanded ? <ChevronUpIcon size={12} /> : <ChevronDownIcon size={12} />}
      </button>

      {expanded && (
        <div className="mt-3 p-4 bg-[var(--color-braun-casing-dark)] rounded-xl border border-black/5 shadow-inner flex flex-col gap-3">
          {/* Row 1: Depth + Limit + Source */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Depth</label>
              <input
                type="number"
                min={1}
                max={100000}
                value={options.depth}
                onChange={(e) => update('depth', parseInt(e.target.value) || 5)}
                className={inputClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Limit</label>
              <input
                type="number"
                min={1}
                max={100000}
                value={options.limit}
                onChange={(e) => update('limit', parseInt(e.target.value) || 10)}
                className={inputClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Source</label>
              <select
                value={options.source}
                onChange={(e) => update('source', e.target.value as CrawlOptions['source'])}
                className={inputClass}
              >
                <option value="all">All</option>
                <option value="sitemaps">Sitemaps</option>
                <option value="links">Links</option>
              </select>
            </div>
          </div>

          {/* Row 2: Formats */}
          <div className="flex flex-col gap-1">
            <label className={labelClass}>Formats</label>
            <div className="flex gap-2">
              {(['markdown', 'html', 'json'] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => toggleFormat(fmt)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border-t border-l transition-all ${
                    options.formats.includes(fmt)
                      ? 'bg-[var(--color-braun-orange)] text-white border-orange-400/30'
                      : 'bg-[var(--color-braun-casing)] text-[var(--color-braun-gray)] border-white/40'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Row 3: Toggles */}
          <div className="flex flex-wrap gap-4">
            {([
              ['render', 'Render JS'],
              ['includeExternalLinks', 'External Links'],
              ['includeSubdomains', 'Subdomains'],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options[key] as boolean}
                  onChange={(e) => update(key, e.target.checked)}
                  className="accent-[var(--color-braun-orange)] w-3.5 h-3.5"
                />
                <span className={labelClass}>{label}</span>
              </label>
            ))}
          </div>

          {/* Row 4: Patterns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Include Patterns</label>
              <input
                type="text"
                placeholder="**/docs/*, **/api/*"
                value={options.includePatterns}
                onChange={(e) => update('includePatterns', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Exclude Patterns</label>
              <input
                type="text"
                placeholder="*/archive/*, */changelog/*"
                value={options.excludePatterns}
                onChange={(e) => update('excludePatterns', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
