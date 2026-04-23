'use client';

import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

export interface JsonOptions {
  prompt: string;
  schema: string;
  customModel: string;
  customAuthorization: string;
}

export const DEFAULT_JSON_OPTIONS: JsonOptions = {
  prompt: '',
  schema: '',
  customModel: '',
  customAuthorization: '',
};

interface JsonConfigProps {
  options: JsonOptions;
  onChange: (options: JsonOptions) => void;
}

export default function JsonConfig({ options, onChange }: JsonConfigProps) {
  const [expanded, setExpanded] = useState(true);

  const update = <K extends keyof JsonOptions>(key: K, value: JsonOptions[K]) => {
    onChange({ ...options, [key]: value });
  };

  const inputClass = "w-full px-3 py-2 bg-[var(--color-braun-screen)] text-[var(--color-lcd-text)] rounded-lg border border-black/50 shadow-[var(--shadow-screen-inset)] text-xs tracking-wider focus:outline-none placeholder-[var(--color-lcd-text)]/20";
  const labelClass = "text-[9px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest";

  return (
    <div className="w-full relative z-10">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-[10px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest hover:text-[var(--color-braun-black)] transition-colors"
      >
        AI Extraction Config
        {expanded ? <ChevronUpIcon size={12} /> : <ChevronDownIcon size={12} />}
      </button>

      {expanded && (
        <div className="mt-3 p-4 bg-[var(--color-braun-casing-dark)] rounded-xl border border-black/5 shadow-inner flex flex-col gap-3">
          {/* Prompt */}
          <div className="flex flex-col gap-1">
            <label className={labelClass}>Prompt</label>
            <textarea
              placeholder="Extract all product names and prices from this page..."
              value={options.prompt}
              onChange={(e) => update('prompt', e.target.value)}
              rows={3}
              className={inputClass + ' resize-y'}
            />
          </div>

          {/* JSON Schema */}
          <div className="flex flex-col gap-1">
            <label className={labelClass}>Response JSON Schema</label>
            <textarea
              placeholder={'{\n  "type": "object",\n  "properties": {\n    "items": { "type": "array" }\n  }\n}'}
              value={options.schema}
              onChange={(e) => update('schema', e.target.value)}
              rows={5}
              className={inputClass + ' resize-y font-mono'}
            />
          </div>

          {/* Custom AI Model + Key */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Custom AI Model</label>
              <input
                type="text"
                placeholder="@cf/meta/llama-3..."
                value={options.customModel}
                onChange={(e) => update('customModel', e.target.value)}
                className={inputClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Custom AI Key</label>
              <input
                type="password"
                placeholder="Authorization key"
                value={options.customAuthorization}
                onChange={(e) => update('customAuthorization', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
