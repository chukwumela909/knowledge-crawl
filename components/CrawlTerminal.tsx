'use client';

import { useEffect, useRef } from 'react';

export interface LogEntry {
  timestamp: string;
  status: 'INFO' | 'SUCCESS' | 'ERROR';
  message: string;
}

interface CrawlTerminalProps {
  logs: LogEntry[];
  isCrawling: boolean;
}

export default function CrawlTerminal({ logs, isCrawling }: CrawlTerminalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="flex flex-col gap-2 w-full h-full justify-end mt-2 select-none">
      <div className="relative group flex-1">
        <div className="relative h-36 sm:h-48 w-full bg-transparent overflow-hidden flex flex-col">
          {/* Subtle Scanline Overlay for Calculator Glass */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.04] bg-[linear-gradient(rgba(255,255,255,0)_50%,rgba(0,0,0,0.4)_50%),linear-gradient(90deg,rgba(255,255,255,0.03),rgba(255,255,255,0.03),rgba(255,255,255,0.03))] bg-[length:100%_4px,4px_100%]" />

          {/* Terminal Content Box */}
          <div 
            ref={scrollRef}
            className="flex-1 p-2 font-mono text-[14px] sm:text-[18px] leading-relaxed overflow-y-auto scroll-smooth custom-scrollbar mt-auto flex flex-col justify-end tracking-wider sm:tracking-widest"
            style={{ textShadow: '0 0 6px rgba(242,242,242,0.6)' }}
          >
            {logs.length === 0 ? (
              <div className="text-[var(--color-lcd-text)]/40 text-right uppercase text-[16px]">0 objects</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="flex gap-4 mb-2 group/line justify-end text-right">
                  <span className={'font-bold shrink-0 opacity-80 ' + (log.status === 'SUCCESS' ? 'text-green-400' : log.status === 'ERROR' ? 'text-red-400' : 'text-[var(--color-lcd-text)]')}>
                    {log.status === 'INFO' ? 'RUN' : log.status}
                  </span>
                  <span className="text-[var(--color-lcd-text)] max-w-full break-all whitespace-normal">
                    {log.message}
                  </span>
                </div>
              ))
            )}
            
            {/* Blinking Cursor */}
            {isCrawling && (
              <div className="w-full flex justify-end mt-2 pr-1">
                <div className="w-3 h-5 bg-[var(--color-lcd-text)] animate-[blink_1.5s_infinite]" style={{ boxShadow: '0 0 8px rgba(242,242,242,0.8)' }} />
              </div>
            )}
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 0px;
          display: none;
        }
      `}</style>
    </div>
  );
}
