'use client';

import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

export interface AdvancedOptions {
  authMethod: 'none' | 'basic' | 'cookies' | 'token';
  username: string;
  password: string;
  cookies: string;
  extraHeaders: string;
  userAgent: string;
  waitUntil: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
  timeout: number;
  waitForSelector: string;
  viewportWidth: number;
  viewportHeight: number;
}

export const DEFAULT_ADVANCED: AdvancedOptions = {
  authMethod: 'none',
  username: '',
  password: '',
  cookies: '',
  extraHeaders: '',
  userAgent: '',
  waitUntil: 'load',
  timeout: 30000,
  waitForSelector: '',
  viewportWidth: 1920,
  viewportHeight: 1080,
};

interface AdvancedPanelProps {
  options: AdvancedOptions;
  onChange: (options: AdvancedOptions) => void;
}

export default function AdvancedPanel({ options, onChange }: AdvancedPanelProps) {
  const [expanded, setExpanded] = useState(false);

  const update = <K extends keyof AdvancedOptions>(key: K, value: AdvancedOptions[K]) => {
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
        Advanced Options
        {expanded ? <ChevronUpIcon size={12} /> : <ChevronDownIcon size={12} />}
      </button>

      {expanded && (
        <div className="mt-3 p-4 bg-[var(--color-braun-casing-dark)] rounded-xl border border-black/5 shadow-inner flex flex-col gap-3">
          {/* Row 1: Auth Method */}
          <div className="flex flex-col gap-1">
            <label className={labelClass}>Auth Method</label>
            <select
              value={options.authMethod}
              onChange={(e) => update('authMethod', e.target.value as AdvancedOptions['authMethod'])}
              className={inputClass}
            >
              <option value="none">None</option>
              <option value="basic">Basic Auth</option>
              <option value="cookies">Cookies</option>
              <option value="token">Token Header</option>
            </select>
          </div>

          {/* Basic Auth Fields */}
          {options.authMethod === 'basic' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className={labelClass}>Username</label>
                <input
                  type="text"
                  placeholder="username"
                  value={options.username}
                  onChange={(e) => update('username', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className={labelClass}>Password</label>
                <input
                  type="password"
                  placeholder="password"
                  value={options.password}
                  onChange={(e) => update('password', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* Cookies Field */}
          {options.authMethod === 'cookies' && (
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Cookies (JSON Array)</label>
              <textarea
                placeholder={'[\n  { "name": "session", "value": "abc123", "domain": ".example.com" }\n]'}
                value={options.cookies}
                onChange={(e) => update('cookies', e.target.value)}
                rows={4}
                className={inputClass + ' resize-y'}
              />
            </div>
          )}

          {/* Token Header */}
          {options.authMethod === 'token' && (
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Extra HTTP Headers (JSON)</label>
              <textarea
                placeholder={'{\n  "Authorization": "Bearer your-token"\n}'}
                value={options.extraHeaders}
                onChange={(e) => update('extraHeaders', e.target.value)}
                rows={3}
                className={inputClass + ' resize-y'}
              />
            </div>
          )}

          {/* User Agent */}
          <div className="flex flex-col gap-1">
            <label className={labelClass}>Custom User Agent</label>
            <input
              type="text"
              placeholder="Mozilla/5.0 ..."
              value={options.userAgent}
              onChange={(e) => update('userAgent', e.target.value)}
              className={inputClass}
            />
          </div>

          {/* Wait Until + Timeout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Wait Until</label>
              <select
                value={options.waitUntil}
                onChange={(e) => update('waitUntil', e.target.value as AdvancedOptions['waitUntil'])}
                className={inputClass}
              >
                <option value="load">load</option>
                <option value="domcontentloaded">domcontentloaded</option>
                <option value="networkidle0">networkidle0</option>
                <option value="networkidle2">networkidle2</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Timeout (ms)</label>
              <input
                type="number"
                min={1000}
                max={120000}
                value={options.timeout}
                onChange={(e) => update('timeout', parseInt(e.target.value) || 30000)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Wait For Selector */}
          <div className="flex flex-col gap-1">
            <label className={labelClass}>Wait For Selector</label>
            <input
              type="text"
              placeholder="#content, .loaded"
              value={options.waitForSelector}
              onChange={(e) => update('waitForSelector', e.target.value)}
              className={inputClass}
            />
          </div>

          {/* Viewport */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Viewport Width</label>
              <input
                type="number"
                min={320}
                max={3840}
                value={options.viewportWidth}
                onChange={(e) => update('viewportWidth', parseInt(e.target.value) || 1920)}
                className={inputClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className={labelClass}>Viewport Height</label>
              <input
                type="number"
                min={240}
                max={2160}
                value={options.viewportHeight}
                onChange={(e) => update('viewportHeight', parseInt(e.target.value) || 1080)}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
