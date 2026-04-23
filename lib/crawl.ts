import type { OperationMode } from '../components/ModeSelector';
import type { CrawlOptions } from '../components/CrawlConfig';
import type { AdvancedOptions } from '../components/AdvancedPanel';
import type { JsonOptions } from '../components/JsonConfig';
import type { ScrapeOptions } from '../components/ScrapeConfig';
import type { CrawlPageResult } from '../components/BraunMarkdownModal';

export interface OutputData {
  type: OperationMode;
  content: string;
  binaryUrl?: string;
  fileName: string;
  mimeType: string;
  pages?: CrawlPageResult[];
}

const ROUTE_MAP: Record<OperationMode, string> = {
  markdown: '/api/markdown',
  html: '/api/content',
  screenshot: '/api/screenshot',
  pdf: '/api/pdf',
  snapshot: '/api/snapshot',
  links: '/api/links',
  scrape: '/api/scrape',
  json: '/api/json',
  crawl: '/api/crawl',
};

const MIME_MAP: Record<OperationMode, string> = {
  markdown: 'text/markdown',
  html: 'text/html',
  screenshot: 'image/png',
  pdf: 'application/pdf',
  snapshot: 'application/json',
  links: 'application/json',
  scrape: 'application/json',
  json: 'application/json',
  crawl: 'application/json',
};

const EXT_MAP: Record<OperationMode, string> = {
  markdown: '.md',
  html: '.html',
  screenshot: '.png',
  pdf: '.pdf',
  snapshot: '.json',
  links: '.json',
  scrape: '.json',
  json: '.json',
  crawl: '.json',
};

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/\./g, '_');
  } catch {
    return 'output';
  }
}

/** Build Cloudflare-compatible body fields from AdvancedOptions */
function buildAdvancedBody(adv?: AdvancedOptions): Record<string, unknown> {
  if (!adv) return {};
  const body: Record<string, unknown> = {};

  // Auth
  if (adv.authMethod === 'basic' && adv.username) {
    body.authenticate = { username: adv.username, password: adv.password };
  } else if (adv.authMethod === 'cookies' && adv.cookies.trim()) {
    try { body.cookies = JSON.parse(adv.cookies); } catch { /* skip invalid json */ }
  } else if (adv.authMethod === 'token' && adv.extraHeaders.trim()) {
    try { body.setExtraHTTPHeaders = JSON.parse(adv.extraHeaders); } catch { /* skip */ }
  }

  if (adv.userAgent) body.userAgent = adv.userAgent;

  // gotoOptions — only include non-default values
  const gotoOptions: Record<string, unknown> = {};
  if (adv.waitUntil !== 'load') gotoOptions.waitUntil = adv.waitUntil;
  if (adv.timeout !== 30000) gotoOptions.timeout = adv.timeout;
  if (Object.keys(gotoOptions).length > 0) body.gotoOptions = gotoOptions;

  if (adv.waitForSelector) body.waitForSelector = { selector: adv.waitForSelector };

  // Viewport — only include non-default
  if (adv.viewportWidth !== 1920 || adv.viewportHeight !== 1080) {
    body.viewport = { width: adv.viewportWidth, height: adv.viewportHeight };
  }

  return body;
}

/** Build body fields for JSON (AI) mode */
function buildJsonBody(opts?: JsonOptions): Record<string, unknown> {
  if (!opts) return {};
  const body: Record<string, unknown> = {};

  if (opts.prompt) body.prompt = opts.prompt;

  if (opts.schema.trim()) {
    try {
      body.response_format = { type: 'json_schema', schema: JSON.parse(opts.schema) };
    } catch { /* skip invalid json */ }
  }

  if (opts.customModel && opts.customAuthorization) {
    body.custom_ai = [{ model: opts.customModel, authorization: opts.customAuthorization }];
  }

  return body;
}

/** Build body fields for Scrape mode */
function buildScrapeBody(opts?: ScrapeOptions): Record<string, unknown> {
  if (!opts) return {};
  const selectors = opts.selectors.filter(s => s.trim());
  if (selectors.length === 0) return {};
  return { elements: selectors.map(selector => ({ selector })) };
}

export interface ExtraOptions {
  advanced?: AdvancedOptions;
  jsonOptions?: JsonOptions;
  scrapeOptions?: ScrapeOptions;
}

export async function executeCrawl(
  mode: OperationMode,
  targetUrl: string,
  extra?: ExtraOptions,
): Promise<OutputData> {
  const accountId = localStorage.getItem('cf_account_id');
  const apiToken = localStorage.getItem('cf_api_token');

  if (!accountId || !apiToken) {
    throw new Error('Credentials not configured.');
  }

  const route = ROUTE_MAP[mode];
  const hostname = getHostname(targetUrl);

  const advancedBody = buildAdvancedBody(extra?.advanced);
  const jsonBody = mode === 'json' ? buildJsonBody(extra?.jsonOptions) : {};
  const scrapeBody = mode === 'scrape' ? buildScrapeBody(extra?.scrapeOptions) : {};

  const res = await fetch(route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: targetUrl, accountId, apiToken, ...advancedBody, ...jsonBody, ...scrapeBody }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    const msg = err?.errors?.[0]?.message ?? err?.error ?? `Request failed (${res.status})`;
    throw new Error(msg);
  }

  // Binary responses (screenshot, pdf)
  if (mode === 'screenshot' || mode === 'pdf') {
    const blob = await res.blob();
    const binaryUrl = URL.createObjectURL(blob);
    return {
      type: mode,
      content: '',
      binaryUrl,
      fileName: `${hostname}${EXT_MAP[mode]}`,
      mimeType: MIME_MAP[mode],
    };
  }

  // JSON responses
  const data = await res.json();
  const result = data.result ?? data;

  let content: string;
  if (mode === 'markdown' || mode === 'html') {
    content = typeof result === 'string' ? result : JSON.stringify(result, null, 2);
  } else {
    content = JSON.stringify(result, null, 2);
  }

  return {
    type: mode,
    content,
    fileName: `${hostname}${EXT_MAP[mode]}`,
    mimeType: MIME_MAP[mode],
  };
}

export function downloadOutput(output: OutputData) {
  const a = document.createElement('a');

  if (output.binaryUrl) {
    a.href = output.binaryUrl;
  } else {
    const blob = new Blob([output.content], { type: output.mimeType });
    a.href = URL.createObjectURL(blob);
  }

  a.download = output.fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function copyOutput(output: OutputData) {
  if (output.content) {
    await navigator.clipboard.writeText(output.content);
  } else if (output.binaryUrl) {
    // For binary, copy the base64 data URL
    const res = await fetch(output.binaryUrl);
    const blob = await res.blob();
    await navigator.clipboard.write([
      new ClipboardItem({ [blob.type]: blob }),
    ]);
  }
}

// --- Async Crawl Functions ---

function getCredentials() {
  const accountId = localStorage.getItem('cf_account_id');
  const apiToken = localStorage.getItem('cf_api_token');
  if (!accountId || !apiToken) throw new Error('Credentials not configured.');
  return { accountId, apiToken };
}

export async function startCrawlJob(
  targetUrl: string,
  options: CrawlOptions,
  advanced?: AdvancedOptions,
): Promise<string> {
  const { accountId, apiToken } = getCredentials();

  const advancedBody = buildAdvancedBody(advanced);

  const body: Record<string, unknown> = {
    url: targetUrl,
    accountId,
    apiToken,
    depth: options.depth,
    limit: options.limit,
    source: options.source,
    formats: options.formats,
    render: options.render,
    ...advancedBody,
    options: {
      includeExternalLinks: options.includeExternalLinks,
      includeSubdomains: options.includeSubdomains,
      ...(options.includePatterns ? { includePatterns: options.includePatterns.split(',').map(s => s.trim()).filter(Boolean) } : {}),
      ...(options.excludePatterns ? { excludePatterns: options.excludePatterns.split(',').map(s => s.trim()).filter(Boolean) } : {}),
    },
  };

  const res = await fetch('/api/crawl', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.errors?.[0]?.message ?? err?.error ?? `Failed to start crawl (${res.status})`);
  }

  const data = await res.json();
  return data.result; // job ID string
}

export interface CrawlStatusEvent {
  status: string;
  total: number;
  finished: number;
  browserSecondsUsed: number;
}

export function pollCrawlStream(
  jobId: string,
  onStatus: (event: CrawlStatusEvent) => void,
  onDone: (status: string) => void,
  onError: (message: string) => void,
): () => void {
  const { accountId, apiToken } = getCredentials();

  const es = new EventSource(
    `/api/crawl/${encodeURIComponent(jobId)}/stream`,
  );

  // EventSource doesn't support custom headers, so we'll use a workaround:
  // Close the EventSource and use fetch-based SSE instead.
  es.close();

  let aborted = false;

  (async () => {
    try {
      const res = await fetch(`/api/crawl/${encodeURIComponent(jobId)}/stream`, {
        headers: {
          'x-account-id': accountId,
          'x-api-token': apiToken,
        },
      });

      if (!res.ok || !res.body) {
        onError(`Stream failed (${res.status})`);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (!aborted) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        let eventType = '';
        for (const line of lines) {
          if (line.startsWith('event: ')) {
            eventType = line.slice(7).trim();
          } else if (line.startsWith('data: ')) {
            const payload = line.slice(6);
            try {
              const data = JSON.parse(payload);
              if (eventType === 'status') {
                onStatus(data as CrawlStatusEvent);
              } else if (eventType === 'done') {
                onDone(data.status);
              } else if (eventType === 'error') {
                onError(data.message);
              }
            } catch { /* skip malformed */ }
          }
        }
      }
    } catch (err) {
      if (!aborted) {
        onError(err instanceof Error ? err.message : 'Stream error');
      }
    }
  })();

  return () => { aborted = true; };
}

export async function cancelCrawlJob(jobId: string): Promise<void> {
  const { accountId, apiToken } = getCredentials();

  const res = await fetch(`/api/crawl/${encodeURIComponent(jobId)}`, {
    method: 'DELETE',
    headers: {
      'x-account-id': accountId,
      'x-api-token': apiToken,
    },
  });

  if (!res.ok) {
    throw new Error(`Cancel failed (${res.status})`);
  }
}

export async function fetchCrawlResults(jobId: string): Promise<OutputData> {
  const { accountId, apiToken } = getCredentials();

  const res = await fetch(`/api/crawl/${encodeURIComponent(jobId)}`, {
    headers: {
      'x-account-id': accountId,
      'x-api-token': apiToken,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch results (${res.status})`);
  }

  const data = await res.json();
  const result = data.result;
  const content = JSON.stringify(result, null, 2);

  // Extract per-page results — Cloudflare uses "records" array
  let pages: CrawlPageResult[] | undefined;
  if (result && Array.isArray(result.records)) {
    pages = result.records.map((entry: Record<string, unknown>) => ({
      url: (entry.url as string) ?? '',
      status: (entry.status as string) ?? 'unknown',
      html: entry.html as string | undefined,
      markdown: entry.markdown as string | undefined,
      json: entry.json as object | undefined,
    }));
  }

  return {
    type: 'crawl',
    content,
    fileName: `crawl_${jobId.slice(0, 8)}.json`,
    mimeType: 'application/json',
    pages,
  };
}
