'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon, CheckCircleIcon, AlertCircleIcon, LoaderIcon } from 'lucide-react';

interface CredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (accountId: string, apiToken: string) => void;
}

type TestStatus = 'idle' | 'testing' | 'success' | 'error';

export default function CredentialsModal({ isOpen, onClose, onSave }: CredentialsModalProps) {
  const [accountId, setAccountId] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [testStatus, setTestStatus] = useState<TestStatus>('idle');
  const [testMessage, setTestMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setAccountId(localStorage.getItem('cf_account_id') ?? '');
      setApiToken(localStorage.getItem('cf_api_token') ?? '');
      setTestStatus('idle');
      setTestMessage('');
    }
  }, [isOpen]);

  const handleSave = useCallback(async () => {
    if (!accountId.trim() || !apiToken.trim()) {
      setTestStatus('error');
      setTestMessage('Both fields are required.');
      return;
    }

    setTestStatus('testing');
    setTestMessage('Testing connection...');

    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: 'https://example.com',
          accountId: accountId.trim(),
          apiToken: apiToken.trim(),
        }),
      });

      if (res.ok) {
        setTestStatus('success');
        setTestMessage('Connection verified.');
        localStorage.setItem('cf_account_id', accountId.trim());
        localStorage.setItem('cf_api_token', apiToken.trim());
        onSave(accountId.trim(), apiToken.trim());
        setTimeout(onClose, 800);
      } else {
        const data = await res.json().catch(() => null);
        setTestStatus('error');
        setTestMessage(data?.error ?? `Connection failed (${res.status}).`);
      }
    } catch {
      setTestStatus('error');
      setTestMessage('Network error. Check your connection.');
    }
  }, [accountId, apiToken, onSave, onClose]);

  // Enter to save, Esc handled by parent
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleSave]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-md bg-[var(--color-braun-casing)] rounded-[20px] shadow-[var(--shadow-device)] border-t-[3px] border-l-[3px] border-white/70 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <header className="flex justify-between items-center px-6 py-4 border-b border-black/5">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-[var(--color-braun-gray)] uppercase tracking-widest">Settings</span>
                <span className="text-xs font-bold text-[var(--color-braun-black)]">CLOUDFLARE CREDENTIALS</span>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[var(--color-braun-casing-dark)] flex items-center justify-center hover:bg-[var(--color-braun-red)] hover:text-white transition-colors shadow-sm"
              >
                <XIcon size={16} />
              </button>
            </header>

            {/* Body */}
            <div className="p-6 flex flex-col gap-5">
              {/* Account ID */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest">
                  Account ID
                </label>
                <input
                  type="text"
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                  placeholder="e.g. a1b2c3d4e5f6..."
                  className="w-full px-4 py-3 bg-[var(--color-braun-screen)] text-[var(--color-lcd-text)] rounded-xl border border-black/50 shadow-[var(--shadow-screen-inset)] text-sm tracking-wider focus:outline-none placeholder-[var(--color-lcd-text)]/20"
                  style={{ textShadow: '0 0 6px rgba(242,242,242,0.3)' }}
                />
              </div>

              {/* API Token */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest">
                  API Token
                </label>
                <input
                  type="password"
                  value={apiToken}
                  onChange={(e) => setApiToken(e.target.value)}
                  placeholder="Bearer token with Browser Rendering Edit"
                  className="w-full px-4 py-3 bg-[var(--color-braun-screen)] text-[var(--color-lcd-text)] rounded-xl border border-black/50 shadow-[var(--shadow-screen-inset)] text-sm tracking-wider focus:outline-none placeholder-[var(--color-lcd-text)]/20"
                  style={{ textShadow: '0 0 6px rgba(242,242,242,0.3)' }}
                />
              </div>

              {/* Test Status */}
              {testStatus !== 'idle' && (
                <div className={`flex items-center gap-2 text-xs font-bold tracking-wider uppercase ${
                  testStatus === 'testing' ? 'text-[var(--color-braun-gray)]' :
                  testStatus === 'success' ? 'text-[var(--color-braun-green)]' :
                  'text-[var(--color-braun-red)]'
                }`}>
                  {testStatus === 'testing' && <LoaderIcon size={14} className="animate-spin" />}
                  {testStatus === 'success' && <CheckCircleIcon size={14} />}
                  {testStatus === 'error' && <AlertCircleIcon size={14} />}
                  {testMessage}
                </div>
              )}
            </div>

            {/* Footer */}
            <footer className="px-6 py-4 border-t border-black/5 flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-5 py-2.5 bg-[var(--color-braun-casing-dark)] text-[var(--color-braun-black)] rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-[var(--color-braun-gray)] hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={testStatus === 'testing'}
                className="px-5 py-2.5 bg-[var(--color-braun-orange)] text-white rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-[var(--color-braun-red)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              >
                {testStatus === 'testing' ? 'Testing...' : 'Save & Test'}
              </button>
            </footer>

            {/* Corner screws */}
            <div className="absolute top-3 left-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />
            <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />
            <div className="absolute bottom-3 left-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />
            <div className="absolute bottom-3 right-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
