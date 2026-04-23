# Knowledge Crawl — Product Requirements Document

> **Version:** 1.0  
> **Type:** Personal Tool  
> **Stack:** Next.js 16 + TypeScript + Tailwind CSS v4 + Framer Motion  
> **API Backend:** Cloudflare Browser Rendering REST API (user-provided credentials)  
> **Design Language:** Braun Hardware Aesthetic (see `design-system/design-system.md`)

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Architecture](#2-architecture)
3. [User Flow](#3-user-flow)
4. [Feature Specifications](#4-feature-specifications)
5. [API Integration Map](#5-api-integration-map)
6. [Component Inventory](#6-component-inventory)
7. [Page & Route Structure](#7-page--route-structure)
8. [Data Models](#8-data-models)
9. [Implementation Plan](#9-implementation-plan)
10. [File Structure](#10-file-structure)
11. [Constraints & Non-Goals](#11-constraints--non-goals)

---

## 1. Product Overview

**Knowledge Crawl** is a personal web crawling dashboard built as a skeuomorphic Braun-inspired hardware device. It wraps the full Cloudflare Browser Rendering REST API into an elegant single-page interface.

### What It Does

- Accepts a target URL
- Crawls single pages, multiple pages, sitemaps, or recursive link trees
- Outputs results in multiple formats: Markdown, JSON, HTML, PDF, Screenshot (PNG)
- Extracts structured data using AI (Cloudflare `/json` endpoint)
- Extracts links, scrapes specific elements, and takes full snapshots
- Streams real-time crawl progress to a terminal display
- Allows download and clipboard copy of all outputs

### Who It's For

A single power user (you) who needs a visual control panel for web crawling and content extraction.

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────┐
│                    BROWSER (Client)                  │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │         Braun Hardware UI (React)             │   │
│  │  ┌────────┐ ┌──────────┐ ┌───────────────┐  │   │
│  │  │ Config │ │ Terminal  │ │  Output Panel  │  │   │
│  │  │ Panel  │ │ (Realtime)│ │  (Preview/DL)  │  │   │
│  │  └────────┘ └──────────┘ └───────────────┘  │   │
│  └──────────────────────────────────────────────┘   │
│                        │                             │
│                        ▼                             │
│  ┌──────────────────────────────────────────────┐   │
│  │        Next.js API Routes (Server)            │   │
│  │                                               │   │
│  │   /api/crawl     → POST/GET/DELETE /crawl     │   │
│  │   /api/markdown   → POST /markdown            │   │
│  │   /api/content    → POST /content             │   │
│  │   /api/screenshot → POST /screenshot          │   │
│  │   /api/pdf        → POST /pdf                 │   │
│  │   /api/json       → POST /json                │   │
│  │   /api/links      → POST /links               │   │
│  │   /api/scrape     → POST /scrape              │   │
│  │   /api/snapshot   → POST /snapshot            │   │
│  └──────────────────────────────────────────────┘   │
│                        │                             │
└────────────────────────┼─────────────────────────────┘
                         │
                         ▼
          ┌──────────────────────────────┐
          │   Cloudflare Browser         │
          │   Rendering REST API         │
          │   (User's Account + Token)   │
          └──────────────────────────────┘
```

### Key Decisions

- **No database.** All results are ephemeral — displayed in the UI, downloadable, then gone.
- **No rate limiting.** Single-user tool; Cloudflare's own limits apply.
- **User-provided credentials.** Account ID and API Token entered in the UI, stored in `localStorage` (client-side only) and passed per-request to the Next.js API routes.
- **Next.js API routes as proxy.** The browser never calls Cloudflare directly. API routes proxy requests, keeping the token server-side per-request and enabling SSE streaming for crawl jobs.

---

## 3. User Flow

### First-Time Setup

```
1. User opens app
2. Sees setup modal → enters Cloudflare Account ID + API Token
3. Credentials saved to localStorage
4. Modal closes → main dashboard visible
```

### Single-Page Operations (Instant)

```
1. User pastes URL into Target URL input
2. Selects operation mode via toggle/selector:
   - Markdown | HTML | Screenshot | PDF | Snapshot | Scrape | Links | JSON (AI)
3. Optionally configures: auth, headers, cookies, waitUntil, viewport, selectors
4. Clicks [CRAWL] button
5. Terminal shows real-time status → "Fetching..." → "Complete"
6. Output appears in preview panel / modal
7. User clicks [COPY] or [DOWNLOAD]
```

### Multi-Page Crawl (Async with Polling)

```
1. User pastes URL into Target URL input
2. Selects "Crawl" mode (multi-page)
3. Configures: depth, limit, source (all/sitemaps/links), formats, patterns
4. Clicks [CRAWL] button
5. POST /api/crawl → returns job ID
6. Terminal begins polling with SSE stream:
   - "Job started: abc123"
   - "Status: running... 12/50 pages crawled"
   - "Status: running... 34/50 pages crawled"
   - "Status: completed. 50 pages."
7. Results load into output panel (paginated if large)
8. User browses, copies, or downloads results
```

---

## 4. Feature Specifications

### 4.1 Credentials Management

| Detail | Spec |
|---|---|
| **Storage** | `localStorage` — keys: `cf_account_id`, `cf_api_token` |
| **UI** | Settings gear icon → modal with two inputs + save button |
| **Validation** | On save, make a lightweight test call (e.g., `/links` on `example.com`) to verify credentials work |
| **Security** | Tokens never leave the user's machine except proxied through their own Next.js server. Never logged server-side. |

### 4.2 Operation Modes

The user selects one operation mode at a time. Each maps to a Cloudflare endpoint:

| Mode | Endpoint | Output Type | Instant/Async |
|---|---|---|---|
| **Markdown** | `/markdown` | `.md` text | Instant |
| **HTML** | `/content` | `.html` text | Instant |
| **Screenshot** | `/screenshot` | `.png` binary | Instant |
| **PDF** | `/pdf` | `.pdf` binary | Instant |
| **Snapshot** | `/snapshot` | HTML + Base64 PNG | Instant |
| **Links** | `/links` | JSON array of URLs | Instant |
| **Scrape** | `/scrape` | JSON (elements + attributes) | Instant |
| **JSON (AI)** | `/json` | Structured JSON | Instant |
| **Crawl** | `/crawl` | Multi-page (MD/HTML/JSON) | Async (polling) |

### 4.3 Crawl Configuration Panel

Visible when "Crawl" mode is selected:

| Control | Type | Default | Maps To |
|---|---|---|---|
| Depth | Number input | `5` | `depth` |
| Page Limit | Number input | `10` | `limit` |
| Source | Toggle (All / Sitemaps / Links) | `all` | `source` |
| Output Formats | Multi-select checkboxes | `[markdown]` | `formats` |
| Render JS | Toggle | `true` | `render` |
| Include External Links | Toggle | `false` | `options.includeExternalLinks` |
| Include Subdomains | Toggle | `false` | `options.includeSubdomains` |
| Include Patterns | Text input (comma-sep) | empty | `options.includePatterns` |
| Exclude Patterns | Text input (comma-sep) | empty | `options.excludePatterns` |

### 4.4 AI Extraction Configuration (JSON Mode)

Visible when "JSON (AI)" mode is selected:

| Control | Type | Maps To |
|---|---|---|
| Prompt | Textarea | `prompt` |
| JSON Schema | Code editor / textarea | `response_format.schema` |
| Custom AI Model | Text input (optional) | `custom_ai[0].model` |
| Custom AI Key | Text input (optional) | `custom_ai[0].authorization` |

### 4.5 Scrape Configuration

Visible when "Scrape" mode is selected:

| Control | Type | Maps To |
|---|---|---|
| CSS Selectors | Repeatable text inputs (add/remove) | `elements[].selector` |

### 4.6 Authentication & Advanced Options

Collapsible "Advanced" panel, available in all modes:

| Control | Type | Maps To |
|---|---|---|
| Auth Method | Dropdown: None / Basic / Cookies / Token | — |
| Username | Text input | `authenticate.username` |
| Password | Text input | `authenticate.password` |
| Cookies | JSON textarea | `cookies` |
| Extra HTTP Headers | JSON textarea | `setExtraHTTPHeaders` |
| Custom User Agent | Text input | `userAgent` |
| Wait Until | Dropdown: load / domcontentloaded / networkidle0 / networkidle2 | `gotoOptions.waitUntil` |
| Timeout (ms) | Number input | `gotoOptions.timeout` |
| Wait For Selector | Text input | `waitForSelector.selector` |
| Viewport Width | Number input | `viewport.width` |
| Viewport Height | Number input | `viewport.height` |

### 4.7 Real-Time Terminal Output

| Detail | Spec |
|---|---|
| **Technology** | Server-Sent Events (SSE) from Next.js API route |
| **Instant operations** | Single log burst: `[HH:MM:SS] INFO Sending request...` → `[HH:MM:SS] SUCCESS Response received (2.3s)` |
| **Crawl operations** | Continuous poll stream: job status, pages discovered, pages completed, errors |
| **Log format** | `[timestamp] STATUS message` — color-coded: INFO (black), SUCCESS (green), ERROR (red) |
| **Auto-scroll** | Always scroll to bottom on new entries |
| **Blinking cursor** | Show animated cursor when operation is in-flight |

### 4.8 Output & Export

| Action | Behavior |
|---|---|
| **Preview** | Text outputs (MD, HTML, JSON, links) shown in the BraunMarkdownModal. Binary outputs (Screenshot, PDF) shown as embedded image / iframe. |
| **Copy** | Copies text content to clipboard. For binary, copies Base64 string. |
| **Download** | Triggers browser download with correct MIME type and extension: `.md`, `.html`, `.json`, `.png`, `.pdf` |
| **Multi-page results** | Each crawled page shown as a collapsible entry in the terminal or a tabbed list in the modal. Bulk download as `.zip` (optional enhancement). |

---

## 5. API Integration Map

All API routes live under `app/api/`. Each is a thin proxy that:
1. Receives the request body + credentials from the client
2. Forwards to `https://api.cloudflare.com/client/v4/accounts/{accountId}/browser-rendering/{endpoint}`
3. Returns the response (streaming for crawl)

### Route → Cloudflare Mapping

| Next.js Route | Method | Cloudflare Endpoint | Notes |
|---|---|---|---|
| `/api/crawl` | POST | `POST /crawl` | Initiates async crawl, returns job ID |
| `/api/crawl/[jobId]` | GET | `GET /crawl/{jobId}` | Polls job status + results |
| `/api/crawl/[jobId]` | DELETE | `DELETE /crawl/{jobId}` | Cancels a running crawl |
| `/api/crawl/[jobId]/stream` | GET | Polls `GET /crawl/{jobId}` | SSE stream — polls every 3s, pushes status to client |
| `/api/markdown` | POST | `POST /markdown` | Returns markdown text |
| `/api/content` | POST | `POST /content` | Returns rendered HTML |
| `/api/screenshot` | POST | `POST /screenshot` | Returns PNG binary |
| `/api/pdf` | POST | `POST /pdf` | Returns PDF binary |
| `/api/snapshot` | POST | `POST /snapshot` | Returns JSON (HTML + Base64 screenshot) |
| `/api/links` | POST | `POST /links` | Returns JSON array of URLs |
| `/api/scrape` | POST | `POST /scrape` | Returns JSON (scraped elements) |
| `/api/json` | POST | `POST /json` | Returns structured JSON via AI |

---

## 6. Component Inventory

All components use the Braun Design System. Reference: `design-system/design-system.md`.

| Component | File | Purpose |
|---|---|---|
| **CrawlerDevice** | `components/CrawlerDevice.tsx` | Main chassis — the full-page "hardware device" container |
| **BraunClock** | `components/BraunClock.tsx` | Analog clock with idle/crawling states |
| **CrawlTerminal** | `components/CrawlTerminal.tsx` | Recessed CRT terminal for real-time log output |
| **BraunButton** | `components/BraunButton.tsx` | Chunky 3D button (primary/secondary/utility variants) |
| **BraunToggle** | `components/BraunToggle.tsx` | Spring-loaded hardware toggle switch |
| **BraunMarkdownModal** | `components/BraunMarkdownModal.tsx` | Glassmorphic overlay for output preview |
| **CredentialsModal** | `components/CredentialsModal.tsx` | Settings modal for Account ID + API Token |
| **ModeSelector** | `components/ModeSelector.tsx` | Horizontal row of mode buttons (MD, HTML, Screenshot, etc.) |
| **CrawlConfig** | `components/CrawlConfig.tsx` | Crawl-specific settings panel (depth, limit, source, patterns) |
| **JsonConfig** | `components/JsonConfig.tsx` | AI extraction settings (prompt, schema, custom model) |
| **ScrapeConfig** | `components/ScrapeConfig.tsx` | CSS selector input(s) for scrape mode |
| **AdvancedPanel** | `components/AdvancedPanel.tsx` | Collapsible auth + page load options |
| **OutputPreview** | `components/OutputPreview.tsx` | Renders output based on type (text, image, PDF, JSON) |

---

## 7. Page & Route Structure

```
app/
├── layout.tsx              ← Root layout (Braun global styles, font)
├── globals.css             ← Design system global CSS
├── page.tsx                ← Single page app — renders CrawlerDevice
│
├── api/
│   ├── crawl/
│   │   ├── route.ts        ← POST: initiate crawl
│   │   └── [jobId]/
│   │       ├── route.ts    ← GET: poll results, DELETE: cancel
│   │       └── stream/
│   │           └── route.ts ← GET: SSE stream for real-time updates
│   ├── markdown/
│   │   └── route.ts        ← POST
│   ├── content/
│   │   └── route.ts        ← POST
│   ├── screenshot/
│   │   └── route.ts        ← POST
│   ├── pdf/
│   │   └── route.ts        ← POST
│   ├── snapshot/
│   │   └── route.ts        ← POST
│   ├── links/
│   │   └── route.ts        ← POST
│   ├── scrape/
│   │   └── route.ts        ← POST
│   └── json/
│       └── route.ts        ← POST
```

---

## 8. Data Models

### 8.1 Client State (React)

```typescript
interface AppState {
  // Credentials
  accountId: string;
  apiToken: string;
  isConfigured: boolean;

  // Current operation
  targetUrl: string;
  mode: OperationMode;
  isCrawling: boolean;

  // Terminal
  logs: LogEntry[];

  // Crawl job (async)
  activeJobId: string | null;
  crawlStatus: CrawlJobStatus | null;

  // Output
  output: OutputData | null;
}

type OperationMode =
  | 'markdown'
  | 'html'
  | 'screenshot'
  | 'pdf'
  | 'snapshot'
  | 'links'
  | 'scrape'
  | 'json'
  | 'crawl';

interface LogEntry {
  timestamp: string;       // "HH:MM:SS"
  status: 'INFO' | 'SUCCESS' | 'ERROR';
  message: string;
}

type CrawlJobStatus =
  | 'running'
  | 'completed'
  | 'cancelled_by_user'
  | 'cancelled_due_to_timeout'
  | 'cancelled_due_to_limits'
  | 'errored';

interface OutputData {
  type: OperationMode;
  content: string;          // Text content (MD, HTML, JSON string)
  binary?: Blob;            // Binary content (PNG, PDF)
  fileName: string;         // Suggested download filename
  mimeType: string;         // MIME type for download
  pages?: CrawlPageResult[];// Multi-page crawl results
}

interface CrawlPageResult {
  url: string;
  status: string;
  html?: string;
  markdown?: string;
  json?: object;
}
```

### 8.2 Crawl Config

```typescript
interface CrawlConfig {
  depth: number;
  limit: number;
  source: 'all' | 'sitemaps' | 'links';
  formats: ('html' | 'markdown' | 'json')[];
  render: boolean;
  includeExternalLinks: boolean;
  includeSubdomains: boolean;
  includePatterns: string[];
  excludePatterns: string[];
}
```

### 8.3 Advanced Options

```typescript
interface AdvancedOptions {
  authMethod: 'none' | 'basic' | 'cookies' | 'token';
  authenticate?: { username: string; password: string };
  cookies?: object[];
  extraHeaders?: Record<string, string>;
  userAgent?: string;
  gotoOptions?: {
    waitUntil?: 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';
    timeout?: number;
  };
  waitForSelector?: { selector: string; timeout?: number };
  viewport?: { width: number; height: number; deviceScaleFactor?: number };
}
```

### 8.4 JSON (AI) Config

```typescript
interface JsonAiConfig {
  prompt?: string;
  responseFormat?: {
    type: 'json_schema';
    schema: object;
  };
  customAi?: {
    model: string;
    authorization: string;
  };
}
```

---

## 9. Implementation Plan

### Phase 1 — Foundation

| Step | Task | Details |
|---|---|---|
| 1.1 | **Project setup** | Install dependencies: `framer-motion`, `lucide-react`. Configure `tailwind.config.ts` with Braun design tokens. Apply `globals.css`. |
| 1.2 | **CrawlerDevice shell** | Build the main chassis component with header (branding + clock), empty screen area, and bottom control row. |
| 1.3 | **BraunClock** | Implement analog clock with `isCrawling` prop for sweep/tick modes. |
| 1.4 | **BraunButton** | Implement with primary/secondary/utility variants and spring animation. |
| 1.5 | **BraunToggle** | Implement spring-loaded toggle for format switching. |
| 1.6 | **CrawlTerminal** | Implement with `logs` prop, auto-scroll, scanline overlay, blinking cursor. |
| 1.7 | **BraunMarkdownModal** | Implement glassmorphic modal for output preview. |

### Phase 2 — Credentials & Mode Selection

| Step | Task | Details |
|---|---|---|
| 2.1 | **CredentialsModal** | Build setup modal. Save to `localStorage`. Test connection on save. |
| 2.2 | **ModeSelector** | Row of labeled buttons for each operation mode. Active state uses `bg-braun-orange`. |
| 2.3 | **URL input** | Wire up the Target URL input field in the main screen area. |

### Phase 3 — Simple Endpoints (Instant Operations)

| Step | Task | Details |
|---|---|---|
| 3.1 | **API route: `/api/markdown`** | Proxy to Cloudflare `/markdown`. Accept body + credentials. Return text. |
| 3.2 | **API route: `/api/content`** | Proxy to Cloudflare `/content`. Return HTML text. |
| 3.3 | **API route: `/api/screenshot`** | Proxy to Cloudflare `/screenshot`. Return PNG binary. |
| 3.4 | **API route: `/api/pdf`** | Proxy to Cloudflare `/pdf`. Return PDF binary. |
| 3.5 | **API route: `/api/snapshot`** | Proxy to Cloudflare `/snapshot`. Return JSON (HTML + Base64). |
| 3.6 | **API route: `/api/links`** | Proxy to Cloudflare `/links`. Return JSON array. |
| 3.7 | **API route: `/api/scrape`** | Proxy to Cloudflare `/scrape`. Return JSON. |
| 3.8 | **API route: `/api/json`** | Proxy to Cloudflare `/json`. Return JSON. |
| 3.9 | **Wire client → API** | Build fetch utility. On [CRAWL] click: send request, update terminal logs, populate output. |
| 3.10 | **OutputPreview** | Render text in modal, images inline, PDFs as download link + iframe. |
| 3.11 | **Copy + Download** | Implement clipboard copy (navigator.clipboard) and file download (Blob + anchor). |

### Phase 4 — Async Crawl with Real-Time Streaming

| Step | Task | Details |
|---|---|---|
| 4.1 | **API route: `/api/crawl`** | POST proxy → initiate crawl, return `{ jobId }`. |
| 4.2 | **API route: `/api/crawl/[jobId]`** | GET → poll results. DELETE → cancel job. |
| 4.3 | **API route: SSE stream** | GET `/api/crawl/[jobId]/stream` — polls Cloudflare every 3s, pushes status + page count as SSE events to client. Closes when job finishes. |
| 4.4 | **CrawlConfig panel** | Build config UI (depth, limit, source, formats, patterns, toggles). |
| 4.5 | **Wire client SSE** | On crawl start: open `EventSource` to stream route. Parse events → push to terminal logs. On complete → fetch full results → populate output. |
| 4.6 | **Cancel crawl** | Wire [STOP] button to DELETE route. Update terminal. |

### Phase 5 — Advanced Features

| Step | Task | Details |
|---|---|---|
| 5.1 | **AdvancedPanel** | Collapsible section with auth, headers, cookies, viewport, wait options. |
| 5.2 | **JsonConfig** | Prompt textarea, schema textarea, custom AI model input. |
| 5.3 | **ScrapeConfig** | Dynamic list of CSS selector inputs (add/remove). |
| 5.4 | **Multi-page output** | For crawl results: collapsible list of pages in modal. Per-page copy/download. |

### Phase 6 — Polish

| Step | Task | Details |
|---|---|---|
| 6.1 | **Error handling** | Graceful error display in terminal for all failure modes. |
| 6.2 | **Loading states** | Clock sweep mode, button disabled states, terminal cursor. |
| 6.3 | **Responsive layout** | Ensure the device looks good on ≥768px screens. |
| 6.4 | **Keyboard shortcuts** | `Enter` to start crawl, `Esc` to close modals. |

---

## 10. File Structure

```
knowledge-crawl/
├── app/
│   ├── layout.tsx
│   ├── globals.css
│   ├── page.tsx
│   └── api/
│       ├── crawl/
│       │   ├── route.ts
│       │   └── [jobId]/
│       │       ├── route.ts
│       │       └── stream/
│       │           └── route.ts
│       ├── markdown/
│       │   └── route.ts
│       ├── content/
│       │   └── route.ts
│       ├── screenshot/
│       │   └── route.ts
│       ├── pdf/
│       │   └── route.ts
│       ├── snapshot/
│       │   └── route.ts
│       ├── links/
│       │   └── route.ts
│       ├── scrape/
│       │   └── route.ts
│       └── json/
│           └── route.ts
│
├── components/
│   ├── CrawlerDevice.tsx
│   ├── BraunClock.tsx
│   ├── BraunButton.tsx
│   ├── BraunToggle.tsx
│   ├── CrawlTerminal.tsx
│   ├── BraunMarkdownModal.tsx
│   ├── CredentialsModal.tsx
│   ├── ModeSelector.tsx
│   ├── CrawlConfig.tsx
│   ├── JsonConfig.tsx
│   ├── ScrapeConfig.tsx
│   ├── AdvancedPanel.tsx
│   └── OutputPreview.tsx
│
├── lib/
│   ├── cloudflare.ts         ← Shared helper: build CF API URL, forward request
│   ├── types.ts              ← All TypeScript interfaces from §8
│   └── utils.ts              ← Timestamp formatter, clipboard, download helpers
│
├── hooks/
│   ├── useCredentials.ts     ← localStorage read/write for CF credentials
│   ├── useCrawl.ts           ← Main crawl orchestration hook (fetch, SSE, state)
│   └── useTerminal.ts        ← Log management hook (add, clear, auto-scroll ref)
│
├── design-system/
│   └── design-system.md
│
├── tailwind.config.ts        ← Braun design tokens
├── postcss.config.mjs
├── next.config.ts
├── tsconfig.json
└── package.json
```

---

## 11. Constraints & Non-Goals

### Constraints

- **Cloudflare `/crawl` limits:** Max 100,000 pages, 7-day job timeout, results retained 14 days.
- **`/crawl` User-Agent is fixed:** `CloudflareBrowserRenderingCrawler/1.0` — cannot be customized.
- **`/crawl` respects robots.txt:** Including `crawl-delay`. Some sites may block or delay.
- **Bot detection:** Cloudflare Browser Rendering does NOT bypass CAPTCHAs, Turnstile, or WAF.
- **`/json` cost:** Uses Workers AI by default. Each call incurs AI inference costs.
- **PDF max request body:** 50 MB.
- **No persistent storage:** Results are lost on page refresh. This is intentional for v1.

### Non-Goals (v1)

- User accounts / multi-tenancy
- Database / result history
- Rate limiting / queuing
- Scheduled or recurring crawls
- Browser extension or CLI
- Mobile-first responsive design (tablet+ only)
