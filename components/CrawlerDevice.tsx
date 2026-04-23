'use client';

import { useState, useEffect, useRef } from 'react';
import BraunToggle from './BraunToggle';
import BraunButton from './BraunButton';
import CrawlTerminal, { LogEntry } from './CrawlTerminal';
import BraunMarkdownModal from './BraunMarkdownModal';
import CredentialsModal from './CredentialsModal';
import ModeSelector, { OperationMode } from './ModeSelector';
import CrawlConfig, { CrawlOptions, DEFAULT_OPTIONS } from './CrawlConfig';
import AdvancedPanel, { AdvancedOptions, DEFAULT_ADVANCED } from './AdvancedPanel';
import JsonConfig, { JsonOptions, DEFAULT_JSON_OPTIONS } from './JsonConfig';
import ScrapeConfig, { ScrapeOptions, DEFAULT_SCRAPE_OPTIONS } from './ScrapeConfig';
import { executeCrawl, downloadOutput, copyOutput, OutputData, startCrawlJob, pollCrawlStream, cancelCrawlJob, fetchCrawlResults } from '../lib/crawl';
import { DownloadIcon, CopyIcon, PlayIcon, SquareIcon, SettingsIcon } from 'lucide-react';

export default function CrawlerDevice() {
  const [isCrawling, setIsCrawling] = useState(false);
  const [url, setUrl] = useState('');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [credentialsOpen, setCredentialsOpen] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [mode, setMode] = useState<OperationMode>('markdown');
  const [output, setOutput] = useState<OutputData | null>(null);
  const [crawlOptions, setCrawlOptions] = useState<CrawlOptions>(DEFAULT_OPTIONS);
  const [advancedOptions, setAdvancedOptions] = useState<AdvancedOptions>(DEFAULT_ADVANCED);
  const [jsonOptions, setJsonOptions] = useState<JsonOptions>(DEFAULT_JSON_OPTIONS);
  const [scrapeOptions, setScrapeOptions] = useState<ScrapeOptions>(DEFAULT_SCRAPE_OPTIONS);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [clockTime, setClockTime] = useState('');
  const stopStreamRef = useRef<(() => void) | null>(null);

  // Digital clock
  useEffect(() => {
    const tick = () => setClockTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Load credentials status from localStorage on mount
  useEffect(() => {
    const id = localStorage.getItem('cf_account_id');
    const token = localStorage.getItem('cf_api_token');
    if (id && token) {
      setIsConfigured(true);
    } else {
      setCredentialsOpen(true);
    }
  }, []);

  // Keyboard shortcuts: Enter to start, Esc to close modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (modalOpen) setModalOpen(false);
        else if (credentialsOpen) setCredentialsOpen(false);
      }
      if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey && !isCrawling) {
        // Only trigger if not focused on a textarea or the modal/credentials are closed
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'TEXTAREA' && !modalOpen && !credentialsOpen) {
          e.preventDefault();
          handleStart();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleCredentialsSave = () => {
    setIsConfigured(true);
  };

  const addLog = (status: LogEntry['status'], message: string) => {
    setLogs((prev) => [...prev, { timestamp: new Date().toLocaleTimeString(), status, message }]);
  };

  const handleStartCrawlJob = async () => {
    addLog('INFO', `[CRAWL] Starting multi-page crawl for ${url}...`);
    setIsCrawling(true);
    setOutput(null);

    try {
      const jobId = await startCrawlJob(url, crawlOptions, advancedOptions);
      setActiveJobId(jobId);
      addLog('SUCCESS', `Job started: ${jobId.slice(0, 8)}...`);

      const stopFn = pollCrawlStream(
        jobId,
        (evt) => {
          addLog('INFO', `${evt.status} — ${evt.finished}/${evt.total} pages (${evt.browserSecondsUsed.toFixed(1)}s)`);
        },
        async (status) => {
          addLog('SUCCESS', `Crawl ${status}. Fetching results...`);
          try {
            const result = await fetchCrawlResults(jobId);
            setOutput(result);
            addLog('SUCCESS', `Results ready — ${result.content.length} chars.`);
            setModalOpen(true);
          } catch (err) {
            addLog('ERROR', `Failed to fetch results: ${err instanceof Error ? err.message : 'Unknown'}`);
          }
          setIsCrawling(false);
          setActiveJobId(null);
          stopStreamRef.current = null;
        },
        (message) => {
          addLog('ERROR', `Stream error: ${message}`);
          setIsCrawling(false);
          setActiveJobId(null);
          stopStreamRef.current = null;
        },
      );

      stopStreamRef.current = stopFn;
    } catch (err) {
      addLog('ERROR', `Failed to start crawl: ${err instanceof Error ? err.message : 'Unknown'}`);
      setIsCrawling(false);
    }
  };

  const handleStop = async () => {
    if (activeJobId) {
      try {
        await cancelCrawlJob(activeJobId);
        addLog('INFO', `Cancelled job ${activeJobId.slice(0, 8)}...`);
      } catch {
        addLog('ERROR', 'Failed to cancel job.');
      }
    }
    stopStreamRef.current?.();
    stopStreamRef.current = null;
    setIsCrawling(false);
    setActiveJobId(null);
  };

  const handleStart = async () => {
    if (!isConfigured) {
      setCredentialsOpen(true);
      return;
    }

    if (!url) {
      setLogs([{ timestamp: new Date().toLocaleTimeString(), status: 'ERROR', message: 'No Target URL provided.' }]);
      return;
    }

    if (mode === 'crawl') {
      return handleStartCrawlJob();
    }

    setIsCrawling(true);
    setOutput(null);
    addLog('INFO', `[${mode.toUpperCase()}] Sending request for ${url}...`);

    const startTime = Date.now();

    try {
      const result = await executeCrawl(mode, url, {
        advanced: advancedOptions,
        jsonOptions: mode === 'json' ? jsonOptions : undefined,
        scrapeOptions: mode === 'scrape' ? scrapeOptions : undefined,
      });
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      setOutput(result);
      addLog('SUCCESS', `Response received (${elapsed}s). ${result.binaryUrl ? 'Binary output ready.' : `${result.content.length} chars.`}`);
      setModalOpen(true);
    } catch (err) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      addLog('ERROR', `Failed after ${elapsed}s — ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsCrawling(false);
    }
  };

  const handleDownload = () => {
    if (!output) {
      addLog('ERROR', 'No output to download.');
      return;
    }
    downloadOutput(output);
    addLog('INFO', `Downloaded ${output.fileName}`);
  };

  const handleCopy = async () => {
    if (!output) {
      addLog('ERROR', 'No output to copy.');
      return;
    }
    try {
      await copyOutput(output);
      addLog('SUCCESS', 'Copied to clipboard.');
    } catch {
      addLog('ERROR', 'Clipboard copy failed.');
    }
  };

  return (
    <main className="w-[calc(100%-2rem)] sm:w-full max-w-[680px] mx-auto my-6 sm:my-12 bg-[var(--color-braun-casing)] shadow-[var(--shadow-device)] rounded-[20px] sm:rounded-[28px] p-4 sm:p-8 border-t-[3px] border-l-[3px] border-white/70 flex flex-col gap-4 sm:gap-6 relative overflow-visible">
      
      {/* Background Casing Texture - Extra Grain to simulate raw plastic */}
      <div className="absolute inset-0 rounded-[28px] overflow-hidden pointer-events-none z-0">
         <div className="absolute inset-0 opacity-[0.04] bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 400 400%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%221.5%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')]"></div>
      </div>
      
      {/* Top Section: Branding & Settings */}
      <header className="flex justify-between items-start relative z-10 w-full mb-1 sm:mb-2">
        <div className="flex flex-col">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-braun-black)] tracking-tighter">CRAWL<span className="text-[var(--color-braun-orange)]">.</span></h1>
          <p className="text-[9px] sm:text-[10px] text-[var(--color-braun-gray)] uppercase tracking-[0.2em] mt-1 font-bold">Model 01 / Extractor</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Credential status dot */}
          <div className={`w-2 h-2 rounded-full ${isConfigured ? 'bg-[var(--color-braun-green)] shadow-[0_0_6px_#407530]' : 'bg-[var(--color-braun-red)] shadow-[0_0_6px_#d12e0e] animate-pulse'}`} />
          
          {/* Settings gear */}
          <button
            onClick={() => setCredentialsOpen(true)}
            className="w-10 h-10 rounded-full bg-[var(--color-braun-casing-dark)] flex items-center justify-center hover:bg-[var(--color-braun-gray)] hover:text-white transition-colors shadow-sm border-t border-l border-white/40"
            style={{ WebkitTapHighlightColor: 'transparent' }}
          >
            <SettingsIcon size={16} />
          </button>
          
          {/* Ribbed Vents */}
          <div className="hidden sm:flex gap-1.5 h-12 mt-1 opacity-60">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="w-1.5 h-full rounded-full bg-[var(--color-braun-casing-dark)] shadow-[var(--shadow-screen-inset)]"></div>
            ))}
          </div>
        </div>
      </header>

      {/* Mode Selector */}
      <ModeSelector activeMode={mode} onModeChange={setMode} />

      {/* Crawl Config (visible only in crawl mode) */}
      {mode === 'crawl' && (
        <CrawlConfig options={crawlOptions} onChange={setCrawlOptions} />
      )}

      {/* JSON (AI) Config (visible only in json mode) */}
      {mode === 'json' && (
        <JsonConfig options={jsonOptions} onChange={setJsonOptions} />
      )}

      {/* Scrape Config (visible only in scrape mode) */}
      {mode === 'scrape' && (
        <ScrapeConfig options={scrapeOptions} onChange={setScrapeOptions} />
      )}

      {/* Advanced Options (available in all modes) */}
      <AdvancedPanel options={advancedOptions} onChange={setAdvancedOptions} />

      {/* Main Display: URL Input & Status */}
      <section className="bg-[var(--color-braun-screen)] shadow-[var(--shadow-screen-inset)] rounded-[20px] sm:rounded-[32px] p-4 sm:p-8 flex flex-col gap-4 sm:gap-6 border border-black/50 relative z-10 w-full min-h-[280px] sm:min-h-[360px] overflow-hidden">
        
        {/* Subtle curved glass reflection */}
        <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-white/5 to-transparent pointer-events-none rounded-t-[32px]"></div>

        {/* Display Header (Calculator Style) */}
        <div className="flex justify-between items-center z-10">
           <span className="text-[12px] sm:text-[14px] text-[var(--color-lcd-text)] opacity-80 tracking-widest uppercase">
             {mode}
           </span>
           <span className="text-[14px] sm:text-[16px] text-[var(--color-lcd-text)] opacity-60 tracking-widest tabular-nums" style={{ textShadow: '0 0 8px rgba(242,242,242,0.3)' }}>
             {clockTime}
           </span>
        </div>

        <div className="flex flex-col gap-2 z-10 mt-2">
          <input 
            type="url" 
            placeholder="HTTP://" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isCrawling}
            className="w-full bg-transparent border-none text-right pb-2 text-2xl sm:text-4xl md:text-5xl focus:outline-none text-[var(--color-lcd-text)] placeholder-[var(--color-lcd-text)]/20 transition-colors tracking-wider sm:tracking-widest disabled:opacity-50"
            style={{ textShadow: "0 0 8px rgba(242,242,242,0.3)" }}
          />
        </div>
        
        <CrawlTerminal logs={logs} isCrawling={isCrawling} />
      </section>

      {/* Hardware Controls (Bottom Row) */}
      <section className="flex flex-col sm:flex-row justify-between items-center sm:items-end gap-4 sm:gap-6 pt-2 px-1">
        
        {/* Utility Group */}
        <div className="flex gap-4 sm:gap-6 items-end relative z-10 w-full sm:w-auto justify-center sm:justify-start">
          
          <div className="flex flex-col gap-2 sm:gap-3 items-center mr-2 sm:mr-4">
             <BraunToggle />
          </div>

          <div className="flex gap-3 sm:gap-4 mb-1">
            <BraunButton 
              label="Output" 
              variant="secondary"
              shape="circle"
              icon={<DownloadIcon size={16} />}
              onClick={handleDownload}
              disabled={!output || isCrawling}
            />
            
            <BraunButton 
              label="Copy" 
              variant="secondary"
              shape="circle"
              icon={<CopyIcon size={16} />}
              onClick={handleCopy}
              disabled={!output || isCrawling}
            />
          </div>
        </div>

        {/* Main Power/Start Group */}
        <div className="flex gap-3 sm:gap-4 items-center relative z-10 mb-1">
          <div className="text-right mr-1 hidden sm:block">
            <p className="text-[10px] font-bold text-[var(--color-braun-gray)] uppercase tracking-[0.2em]">Status</p>
            <p className="text-xs font-black text-[var(--color-braun-black)] uppercase tracking-wide">
              {isCrawling ? 'Crawling...' : 'Ready'}
            </p>
          </div>
          
          {isCrawling ? (
            <BraunButton 
              label="Stop" 
              variant="utility"
              shape="square"
              icon={<SquareIcon size={20} />}
              onClick={handleStop}
            />
          ) : (
            <BraunButton 
              label="Start" 
              variant="primary"
              shape="square"
              icon={<PlayIcon size={20} />}
              onClick={handleStart}
            />
          )}
        </div>

      </section>

      <BraunMarkdownModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        content={output?.content ?? ''}
        binaryUrl={output?.binaryUrl}
        outputType={output?.type}
        pages={output?.pages}
      />

      <CredentialsModal
        isOpen={credentialsOpen}
        onClose={() => setCredentialsOpen(false)}
        onSave={handleCredentialsSave}
      />
    </main>
  );
}
