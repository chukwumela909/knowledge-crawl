'use client';

import { playMechanicalClick } from '../lib/haptics';

export type OperationMode =
  | 'markdown'
  | 'html'
  | 'screenshot'
  | 'pdf'
  | 'snapshot'
  | 'links'
  | 'scrape'
  | 'json'
  | 'crawl';

interface ModeSelectorProps {
  activeMode: OperationMode;
  onModeChange: (mode: OperationMode) => void;
}

const modes: { key: OperationMode; label: string }[] = [
  { key: 'markdown', label: 'MD' },
  { key: 'html', label: 'HTML' },
  { key: 'screenshot', label: 'IMG' },
  { key: 'pdf', label: 'PDF' },
  { key: 'snapshot', label: 'SNAP' },
  { key: 'links', label: 'LINKS' },
  { key: 'scrape', label: 'SCRAPE' },
  { key: 'json', label: 'AI' },
  { key: 'crawl', label: 'CRAWL' },
];

export default function ModeSelector({ activeMode, onModeChange }: ModeSelectorProps) {
  return (
    <div className="flex flex-col gap-2 w-full relative z-10">
      <span className="text-[10px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest">
        Mode
      </span>

      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {modes.map((mode) => {
          const isActive = activeMode === mode.key;
          return (
            <button
              key={mode.key}
              onClick={() => {
                playMechanicalClick();
                onModeChange(mode.key);
              }}
              className={`
                px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-[10px] sm:text-[11px] font-black uppercase tracking-widest
                border-t-[1px] border-l-[1px] transition-all duration-100 ease-out
                active:translate-y-[1px] active:scale-[0.97]
                ${isActive
                  ? 'bg-[var(--color-braun-orange)] text-white border-orange-400/30 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.3),0px_3px_0px_#A83B00,0px_5px_8px_rgba(0,0,0,0.2)]'
                  : 'bg-[var(--color-braun-casing-dark)] text-[var(--color-braun-gray)] border-white/40 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.6),0px_2px_0px_#B5B2AA,0px_4px_6px_rgba(0,0,0,0.1)] hover:bg-[var(--color-braun-casing)] hover:text-[var(--color-braun-black)]'
                }
              `}
              style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
            >
              {mode.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
