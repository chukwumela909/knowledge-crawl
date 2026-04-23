'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon, ChevronDownIcon, ChevronUpIcon, CopyIcon, DownloadIcon } from 'lucide-react';
import type { OperationMode } from './ModeSelector';

export interface CrawlPageResult {
  url: string;
  status: string;
  html?: string;
  markdown?: string;
  json?: object;
}

interface MarkdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  binaryUrl?: string;
  outputType?: OperationMode;
  pages?: CrawlPageResult[];
}

const FORMAT_LABELS: Partial<Record<OperationMode, string>> = {
  markdown: 'MARKDOWN.md',
  html: 'CONTENT.html',
  screenshot: 'SCREENSHOT.png',
  pdf: 'OUTPUT.pdf',
  snapshot: 'SNAPSHOT.json',
  links: 'LINKS.json',
  scrape: 'SCRAPE.json',
  json: 'AI_EXTRACT.json',
  crawl: 'CRAWL_RESULTS.json',
};

function PageEntry({ page, index }: { page: CrawlPageResult; index: number }) {
  const [open, setOpen] = useState(false);
  const pageContent = page.markdown ?? page.html ?? (page.json ? JSON.stringify(page.json, null, 2) : '');
  const ext = page.markdown ? '.md' : page.html ? '.html' : '.json';

  const handleCopyPage = async () => {
    if (pageContent) {
      await navigator.clipboard.writeText(pageContent);
    }
  };

  const handleDownloadPage = () => {
    if (!pageContent) return;
    const hostname = (() => { try { return new URL(page.url).hostname.replace(/\./g, '_'); } catch { return 'page'; } })();
    const blob = new Blob([pageContent], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${hostname}_page${index + 1}${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="border border-black/5 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-white/20 hover:bg-white/30 transition-colors text-left"
      >
        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <span className="text-[10px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest">
            Page {index + 1} — {page.status}
          </span>
          <span className="text-xs text-[var(--color-braun-black)] truncate">{page.url}</span>
        </div>
        <div className="flex items-center gap-2 ml-3 flex-shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); handleCopyPage(); }}
            className="w-6 h-6 rounded flex items-center justify-center hover:bg-black/10 transition-colors"
            title="Copy page content"
          >
            <CopyIcon size={11} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleDownloadPage(); }}
            className="w-6 h-6 rounded flex items-center justify-center hover:bg-black/10 transition-colors"
            title="Download page content"
          >
            <DownloadIcon size={11} />
          </button>
          {open ? <ChevronUpIcon size={14} /> : <ChevronDownIcon size={14} />}
        </div>
      </button>
      {open && (
        <div className="px-4 py-3 border-t border-black/5 bg-white/10">
          <div className="font-sans text-[var(--color-braun-black)] whitespace-pre-wrap text-xs leading-relaxed max-h-[40vh] overflow-y-auto">
            {pageContent || 'No content for this page.'}
          </div>
        </div>
      )}
    </div>
  );
}

export default function BraunMarkdownModal({ isOpen, onClose, content, binaryUrl, outputType, pages }: MarkdownModalProps) {
  const formatLabel = outputType ? FORMAT_LABELS[outputType] ?? outputType.toUpperCase() : 'OUTPUT';
  const hasPages = pages && pages.length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
          />

          {/* The Glass Plate */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-3xl max-h-[80vh] bg-white/70 backdrop-blur-xl rounded-[24px] shadow-2xl border border-white/40 overflow-hidden flex flex-col"
          >
            {/* Technical Header */}
            <header className="flex justify-between items-center px-4 sm:px-8 py-4 border-b border-black/5 bg-white/30">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-[var(--color-braun-gray)] uppercase tracking-widest">Document Preview</span>
                <span className="text-xs font-bold text-[var(--color-braun-black)]">
                  OUTPUT_FORMAT: {formatLabel}{hasPages ? ` (${pages.length} pages)` : ''}
                </span>
              </div>
              
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-braun-casing-dark/50 flex items-center justify-center hover:bg-[var(--color-braun-red)] hover:text-white transition-colors shadow-sm"
              >
                <XIcon size={16} />
              </button>
            </header>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 max-w-none">
              {hasPages ? (
                <div className="flex flex-col gap-2">
                  {pages.map((page, i) => (
                    <PageEntry key={page.url + i} page={page} index={i} />
                  ))}
                </div>
              ) : outputType === 'screenshot' && binaryUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={binaryUrl} alt="Screenshot" className="w-full rounded-lg shadow-md" />
              ) : outputType === 'pdf' && binaryUrl ? (
                <iframe src={binaryUrl} className="w-full h-[60vh] rounded-lg border border-black/10" title="PDF Preview" />
              ) : (
                <div className="font-sans text-[var(--color-braun-black)] space-y-4 whitespace-pre-wrap text-sm leading-relaxed">
                  {content || "No content generated yet..."}
                </div>
              )}
            </div>

            {/* Corner 'Screw' Details */}
            <div className="absolute top-3 left-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />
            <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />
            <div className="absolute bottom-3 left-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />
            <div className="absolute bottom-3 right-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />

            {/* Footer Control */}
            <footer className="px-4 sm:px-8 py-4 bg-white/20 border-t border-black/5 flex justify-end">
               <button 
                 onClick={onClose}
                 className="px-6 py-2 bg-[var(--color-braun-black)] text-white rounded-md text-[10px] font-bold uppercase tracking-widest hover:bg-[var(--color-braun-gray)] transition-colors"
               >
                 Close
               </button>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
