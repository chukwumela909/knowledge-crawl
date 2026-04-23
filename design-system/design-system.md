# Braun AI Design System

A complete design system inspired by Dieter Rams' iconic Braun hardware aesthetic — chunky 3D buttons, recessed screens, physical shadows, and utilitarian typography.

---

## Table of Contents

1. [Tailwind Configuration](#1-tailwind-configuration)
2. [Global CSS](#2-global-css)
3. [Component Architecture & Rules](#3-component-architecture--rules)
4. [Layout Example (App Blueprint)](#4-layout-example-app-blueprint)
5. [BraunToggle Component](#5-brauntoggle-component)
6. [BraunClock Component](#6-braunclock-component)
7. [CrawlTerminal Component](#7-crawlterminal-component)
8. [BraunButton Component](#8-braunbutton-component)
9. [BraunMarkdownModal Component](#9-braunmarkdownmodal-component)
10. [Summary](#10-summary)

---

## 1. Tailwind Configuration

**File:** `tailwind.config.ts`

This configuration establishes the strict color palette and the complex shadows required to create the 3D, chunky hardware feel.

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // The hardware casing (Off-white / Warm Beige)
        'braun-casing': '#EBE8E0',
        'braun-casing-dark': '#DFDCD4', 
        
        // Accents
        'braun-orange': '#F25C05',
        'braun-red': '#CC3314',
        'braun-green': '#4A7A3A',
        
        // Typography & Dials
        'braun-black': '#1E1E1E',
        'braun-gray': '#5A5A5A',
        
        // The recessed screen
        'braun-screen': '#F4F5F0', 
      },
      fontFamily: {
        // Classic, utilitarian typography
        sans: ['"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        // Hardware Casing Drop Shadow
        'device': '20px 20px 60px rgba(0, 0, 0, 0.15), -10px -10px 40px rgba(255, 255, 255, 0.8)',
        
        // Deep inset for screens and input fields
        'screen-inset': 'inset 4px 4px 10px rgba(0, 0, 0, 0.2), inset -4px -4px 10px rgba(255, 255, 255, 0.9)',
        
        // Chunky 3D unpressed buttons (Top highlight, dark bottom edge, plus drop shadow)
        'btn-up': 'inset 1px 1px 2px rgba(255,255,255,0.8), inset -1px -2px 4px rgba(0,0,0,0.2), 0px 4px 0px #C5C2BA, 0px 6px 10px rgba(0,0,0,0.15)',
        'btn-orange-up': 'inset 1px 1px 2px rgba(255,255,255,0.5), inset -1px -2px 4px rgba(130,40,0,0.4), 0px 4px 0px #C84B03, 0px 6px 10px rgba(0,0,0,0.2)',
        
        // Pressed button states
        'btn-down': 'inset 2px 4px 6px rgba(0,0,0,0.3), inset -1px -1px 3px rgba(255,255,255,0.5)',
      },
    },
  },
  plugins: [],
};
export default config;
```

---

## 2. Global CSS

**File:** `globals.css`

Enforces Light Mode universally and applies a subtle texture to the background so the "device" sits on a physical-looking surface.

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Strictly enforce light mode surface */
:root {
  color-scheme: light;
}

body {
  background-color: #D5D3CB; /* Slightly darker than the device to make it pop */
  color: #1E1E1E;
  margin: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  /* Optional subtle noise texture to mimic a desk surface */
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E");
}

/* Base typography styling to ensure crisp rendering */
h1, h2, h3, h4, h5, h6, p, button, input {
  font-weight: 500;
  letter-spacing: -0.02em;
  -webkit-font-smoothing: antialiased;
}
```

---

## 3. Component Architecture & Rules

When prompting an AI to build the actual components, hand it these specific structural rules:

### The Chassis (Main Container)

The main app wrapper must use:

```
bg-braun-casing rounded-3xl shadow-device p-8 border border-white/50
```

This creates the physical "box".

### The Screen (Input/Display)

Any area that receives or outputs text (the URL input, the Markdown output) must use:

```
bg-braun-screen shadow-screen-inset rounded-lg p-4
```

### The Buttons

Must be strictly square with slightly rounded corners (`rounded-md`), or perfectly circular (`rounded-full`).

- **Default State:**
  ```
  bg-braun-casing-dark shadow-btn-up active:shadow-btn-down active:translate-y-[4px] transition-all duration-75
  ```

- **Action State (Crawl):**
  ```
  bg-braun-orange text-white shadow-btn-orange-up active:shadow-btn-down active:translate-y-[4px]
  ```

### Labels

All inputs and buttons should have small, stark, uppercase labels positioned near them:

```
text-[10px] tracking-widest text-braun-gray uppercase
```

---

## 4. Layout Example (App Blueprint)

Here is how the AI should structure the grid for the Crawler dashboard:

```tsx
export default function CrawlerDevice() {
  return (
    <main className="w-full max-w-4xl bg-braun-casing shadow-device rounded-[32px] p-10 border-t border-l border-white/60 flex flex-col gap-8">
      
      {/* Top Section: Branding & Clock */}
      <header className="flex justify-between items-start">
        <h1 className="text-3xl font-bold text-braun-black tracking-tighter">CRAWL</h1>
        
        {/* Placeholder for the aesthetic clock */}
        <div className="w-24 h-24 rounded-full bg-braun-screen shadow-screen-inset border-2 border-braun-casing-dark relative">
            {/* Clock hands would go here */}
        </div>
      </header>

      {/* Main Display: URL Input & Status */}
      <section className="bg-braun-screen shadow-screen-inset rounded-xl p-6 flex flex-col gap-4 border border-braun-casing-dark/20">
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-braun-gray uppercase tracking-widest">Target URL</label>
          <input 
            type="url" 
            placeholder="https://" 
            className="w-full bg-transparent border-b-2 border-braun-gray/30 pb-2 text-xl focus:outline-none focus:border-braun-orange text-braun-black placeholder-braun-gray/50"
          />
        </div>
        
        {/* Terminal/Crawl Output Area */}
        <div className="h-48 overflow-y-auto font-mono text-sm text-braun-gray mt-4">
           &gt; Ready to crawl...
        </div>
      </section>

      {/* Hardware Controls (Bottom Row) */}
      <section className="flex justify-between items-end gap-6 pt-4">
        
        {/* Utility Knobs/Selectors */}
        <div className="flex gap-4">
          <div className="flex flex-col items-center gap-2">
            <span className="text-[10px] font-bold text-braun-gray uppercase tracking-widest">Format</span>
            {/* Skeuomorphic Toggle Switch placeholder */}
            <div className="w-16 h-8 bg-braun-casing-dark shadow-screen-inset rounded-full relative cursor-pointer">
               <div className="w-6 h-6 bg-white shadow-btn-up rounded-full absolute top-1 left-1"></div>
            </div>
            <span className="text-xs font-bold text-braun-black">.MD</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button className="w-20 h-20 bg-braun-casing shadow-btn-up active:shadow-btn-down active:translate-y-[4px] transition-all rounded-lg flex flex-col items-center justify-center gap-1 border border-white/40">
            <span className="text-[10px] font-bold text-braun-black uppercase tracking-widest">Copy</span>
          </button>
          
          <button className="w-24 h-24 bg-braun-orange shadow-btn-orange-up active:shadow-btn-down active:translate-y-[4px] transition-all rounded-lg flex flex-col items-center justify-center gap-1 border border-white/20">
            <span className="text-xs font-bold text-white uppercase tracking-widest">Start</span>
          </button>
        </div>

      </section>
    </main>
  );
}
```

---

## 5. BraunToggle Component

To achieve a satisfying mechanical "click" of a Braun hardware switch, we animate three things simultaneously: the horizontal position of the slider, the shadow orientation, and a subtle "rebound" to mimic the spring-loaded physics of a physical toggle.

Uses **Framer Motion** alongside Tailwind for hardware-grade physics.

### Physics Logic

- **The Track (The Well):** A deep inset shadow that makes the switch look carved into the casing.
- **The Slider (The Knob):** A raised element that "glides" across the track.
- **The Interaction:** A short, snappy spring animation (`stiffness: 500, damping: 30`) rather than a smooth, "digital" ease.

### Code

```tsx
'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

const options = ['MD', 'JSON'];

export default function BraunToggle() {
  const [index, setIndex] = useState(0);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Label */}
      <span className="text-[10px] font-bold text-braun-gray uppercase tracking-widest">
        Output Format
      </span>

      {/* The Track (Physical Recess) */}
      <div 
        onClick={() => setIndex(prev => (prev === 0 ? 1 : 0))}
        className="relative w-20 h-10 bg-braun-casing-dark rounded-full cursor-pointer shadow-screen-inset p-1 overflow-hidden border border-black/5"
      >
        {/* The Slider Knob */}
        <motion.div
          initial={false}
          animate={{ x: index === 0 ? 0 : 40 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="w-8 h-8 bg-white rounded-full shadow-btn-up flex items-center justify-center border border-white/50 relative z-10"
        >
          {/* Subtle tactile grip lines on the knob */}
          <div className="flex gap-[2px]">
            <div className="w-[1px] h-3 bg-braun-gray/20" />
            <div className="w-[1px] h-3 bg-braun-gray/20" />
            <div className="w-[1px] h-3 bg-braun-gray/20" />
          </div>
        </motion.div>

        {/* Labels under the knob (Optional hardware look) */}
        <div className="absolute inset-0 flex justify-between items-center px-3 text-[9px] font-black text-braun-gray/40 pointer-events-none">
          <span>MD</span>
          <span>JSON</span>
        </div>
      </div>

      {/* Active State Indicator */}
      <div className="flex gap-2 items-center">
        <div className={`w-1.5 h-1.5 rounded-full transition-colors duration-200 ${index === 0 ? 'bg-braun-orange shadow-[0_0_5px_#F25C05]' : 'bg-braun-gray/30'}`} />
        <span className="text-xs font-bold text-braun-black">{options[index]}</span>
      </div>
    </div>
  );
}
```

### Why This Works

- **Shadow Inversion:** `shadow-screen-inset` on the container vs `shadow-btn-up` on the knob creates the illusion of a knob sitting inside a carved-out channel.
- **Tactile Grip:** Three tiny vertical lines on the knob mimic the molded plastic ridges Dieter Rams used to indicate where a finger should grip.
- **The Spring:** High stiffness and damping makes the animation feel like it has weight and tension.
- **Indicator Light:** Braun devices often feature a small LED or orange marker when a state is active. The `bg-braun-orange` dot serves as that high-contrast visual confirmation.

---

## 6. BraunClock Component

To capture the iconic Braun AB1 or AW10 watch feel, the clock needs a physical "bezel," a recessed face, and perfectly weighted hands.

Uses **Framer Motion** to drive the hands. For the "loading" state, the second hand sweeps smoothly (like a high-end mechanical movement) and pulses in Braun Orange to indicate active crawling.

### Code

```tsx
'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface BraunClockProps {
  isCrawling?: boolean;
}

export default function BraunClock({ isCrawling = false }: BraunClockProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Calculate rotations
  const seconds = time.getSeconds();
  const minutes = time.getMinutes();
  const hours = time.getHours();

  const secondsDegrees = (seconds / 60) * 360;
  const minutesDegrees = (minutes / 60) * 360 + (seconds / 60) * 6;
  const hoursDegrees = (hours / 12) * 360 + (minutes / 60) * 30;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Outer Bezel (The Frame) */}
      <div className="w-48 h-48 rounded-full bg-braun-casing shadow-btn-up p-1 flex items-center justify-center border border-white/40">
        
        {/* Inner Face (Recessed Glass) */}
        <div className="relative w-full h-full rounded-full bg-braun-screen shadow-screen-inset flex items-center justify-center overflow-hidden">
          
          {/* Hour Markers (The Ticks) */}
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-0.5 h-3 bg-braun-gray/40"
              style={{
                transform: `rotate(${i * 30}deg) translateY(-84px)`,
              }}
            />
          ))}

          {/* Center Pin */}
          <div className="absolute w-2 h-2 rounded-full bg-braun-black z-40 shadow-sm" />

          {/* Hour Hand */}
          <motion.div
            animate={{ rotate: hoursDegrees }}
            transition={{ type: 'spring', stiffness: 50, damping: 20 }}
            className="absolute w-1.5 h-12 bg-braun-black rounded-full origin-bottom z-10"
            style={{ bottom: '50%' }}
          />

          {/* Minute Hand */}
          <motion.div
            animate={{ rotate: minutesDegrees }}
            transition={{ type: 'spring', stiffness: 50, damping: 20 }}
            className="absolute w-1 h-16 bg-braun-black rounded-full origin-bottom z-20"
            style={{ bottom: '50%' }}
          />

          {/* Second Hand (The iconic accent) */}
          <motion.div
            animate={{ rotate: secondsDegrees }}
            transition={isCrawling ? { ease: "linear", duration: 1, repeat: Infinity } : { type: 'spring', stiffness: 300, damping: 20 }}
            className={`absolute w-0.5 h-18 origin-bottom z-30 ${isCrawling ? 'bg-braun-orange' : 'bg-braun-red'}`}
            style={{ bottom: '50%' }}
          >
             {/* Small circle on the tail of the second hand */}
            <div className={`absolute -bottom-2 -left-0.5 w-1.5 h-1.5 rounded-full ${isCrawling ? 'bg-braun-orange' : 'bg-braun-red'}`} />
          </motion.div>

          {/* Subtle reflection overlay for glass effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/20 pointer-events-none" />
        </div>
      </div>

      {/* Status Label */}
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${isCrawling ? 'animate-pulse bg-braun-orange shadow-[0_0_8px_#F25C05]' : 'bg-braun-gray/40'}`} />
        <p className="text-[10px] font-bold text-braun-gray uppercase tracking-[0.2em]">
          {isCrawling ? 'System Crawling...' : 'System Idle'}
        </p>
      </div>
    </div>
  );
}
```

### Key Design Details

- **The Physicality:** `shadow-btn-up` on the bezel + `shadow-screen-inset` on the face creates a deep, tactile "clock-in-a-box" look.
- **The "Sweep" Logic:** When `isCrawling` is true, the second hand switches from a "tick-spring" movement to a smooth, linear sweep, and changes color from Red to Orange.
- **The "Glass" Reflection:** A subtle `gradient-to-tr` with very low opacity white mimics light hitting a plexiglass clock face.
- **Hardware Markers:** The 12 tick marks are mathematically positioned to look like painted-on indices.

---

## 7. CrawlTerminal Component

This component serves as the "brain" of the device. The display is treated as a recessed LCD/CRT screen set into the plastic casing.

The typography is critical: a strict monospaced font for the data logs contrasts against the clean sans-serif of the hardware labels.

### Code

```tsx
'use client';

import { useEffect, useRef } from 'react';

interface LogEntry {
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

  // Auto-scroll logic for that "live feed" feel
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Hardware Label */}
      <div className="flex justify-between items-end px-1">
        <label className="text-[10px] font-bold text-braun-gray uppercase tracking-widest">
          Data Stream / Output
        </label>
        {isCrawling && (
          <span className="text-[9px] font-black text-braun-orange animate-pulse">
            LIVE_FEED
          </span>
        )}
      </div>

      {/* The Screen Recess */}
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-black/5 rounded-xl blur-[1px] pointer-events-none" />
        
        <div className="relative h-64 w-full bg-braun-screen shadow-screen-inset rounded-lg border border-braun-casing-dark/30 overflow-hidden flex flex-col">
          
          {/* Subtle Scanline Overlay (Hardware Texture) */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />

          {/* Terminal Content */}
          <div 
            ref={scrollRef}
            className="flex-1 p-4 font-mono text-[13px] leading-relaxed overflow-y-auto scroll-smooth custom-scrollbar"
          >
            {logs.length === 0 ? (
              <div className="text-braun-gray/40 italic">System ready. Awaiting target URL...</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className="flex gap-3 mb-1 group/line">
                  <span className="text-braun-gray/50 shrink-0">[{log.timestamp}]</span>
                  <span className={`font-bold shrink-0 ${
                    log.status === 'SUCCESS' ? 'text-braun-green' : 
                    log.status === 'ERROR' ? 'text-braun-red' : 'text-braun-black'
                  }`}>
                    {log.status}
                  </span>
                  <span className="text-braun-black break-all">{log.message}</span>
                </div>
              ))
            )}
            
            {/* Blinking Cursor */}
            {isCrawling && (
              <div className="inline-block w-2 h-4 bg-braun-orange ml-1 animate-[blink_1s_infinite]" />
            )}
          </div>

          {/* Screen Bottom Status Bar */}
          <div className="h-6 bg-braun-casing-dark/20 border-t border-braun-casing-dark/30 px-3 flex items-center justify-between">
            <div className="flex gap-4">
              <span className="text-[9px] font-bold text-braun-gray">OBJECTS: {logs.length}</span>
              <span className="text-[9px] font-bold text-braun-gray">ENCODING: UTF-8</span>
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-braun-green shadow-[0_0_4px_rgba(74,122,58,0.5)]" />
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #D1D1CB;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
```

### Design Decisions

- **Scanline Overlay:** A CSS linear gradient creates ultra-subtle horizontal lines, making the "screen" feel like an old-school display.
- **The "Recess" Blur:** A small negative inset with a blur creates a "shadow gap" where the screen meets the plastic casing.
- **Color-Coded Status:** Success (Green), Error (Red), and Neutral (Black/Gray) help the user scan logs quickly.
- **Custom Scrollbar:** Narrowed and colored to match the casing (`#D1D1CB`) to maintain the "hardware" illusion.

---

## 8. BraunButton Component

Uses a combination of box-shadow stacking and active-state translation to achieve a "spring-loaded" feel.

In the Braun philosophy, buttons are grouped by function and color-coded:
- **Orange** — Primary/creative action (Start/Crawl)
- **Gray/Off-white** — Utility actions (Download/Copy)

### Code

```tsx
'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface BraunButtonProps {
  children: ReactNode;
  label: string;
  variant?: 'primary' | 'secondary' | 'utility';
  onClick?: () => void;
  icon?: ReactNode;
}

export default function BraunButton({ children, label, variant = 'secondary', onClick, icon }: BraunButtonProps) {
  
  // Style mapping based on Braun hardware standards
  const variants = {
    primary: "bg-braun-orange text-white shadow-btn-orange-up border-orange-400/20",
    secondary: "bg-braun-casing text-braun-black shadow-btn-up border-white/60",
    utility: "bg-braun-gray text-white shadow-btn-up border-white/10 opacity-90",
  };

  return (
    <div className="flex flex-col items-center gap-2">
      {/* The Physical Button */}
      <motion.button
        whileTap={{ 
          y: 4, 
          boxShadow: "inset 2px 4px 8px rgba(0,0,0,0.3), inset -1px -1px 3px rgba(255,255,255,0.2)" 
        }}
        transition={{ type: "spring", stiffness: 600, damping: 30 }}
        onClick={onClick}
        className={`
          relative w-24 h-24 rounded-2xl flex flex-col items-center justify-center gap-2
          border-t border-l transition-all duration-75
          ${variants[variant]}
        `}
      >
        {/* Subtle Matte Texture Overlay */}
        <div className="absolute inset-0 rounded-2xl opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
        
        {/* Icon (if provided) */}
        {icon && <div className="text-2xl mb-1">{icon}</div>}
        
        {/* Main Button Text */}
        <span className="text-[14px] font-black tracking-tight uppercase">
          {children}
        </span>

        {/* Tactile Indicator (The "LED") */}
        {variant === 'primary' && (
          <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-white/40" />
        )}
      </motion.button>

      {/* Hardware Label (Printed on the casing) */}
      <span className="text-[9px] font-bold text-braun-gray uppercase tracking-[0.2em]">
        {label}
      </span>
    </div>
  );
}
```

### Implementation Example: The Action Row

Place this inside your main `CrawlerDevice` container to create the control bank:

```tsx
<div className="flex justify-between items-center w-full px-2 pt-6">
  {/* Utility Group */}
  <div className="flex gap-6">
    <BraunButton 
      label="Output" 
      variant="secondary"
      icon={<DownloadIcon size={20} />}
    >
      DL
    </BraunButton>
    
    <BraunButton 
      label="Clipboard" 
      variant="secondary"
      icon={<CopyIcon size={20} />}
    >
      Copy
    </BraunButton>
  </div>

  {/* Main Power/Start Group */}
  <div className="flex gap-4 items-center">
    <div className="text-right mr-2 hidden md:block">
      <p className="text-[10px] font-bold text-braun-gray uppercase">System Status</p>
      <p className="text-xs font-black text-braun-black uppercase">Ready to Execute</p>
    </div>
    
    <BraunButton 
      label="Execution" 
      variant="primary"
    >
      Crawl
    </BraunButton>
  </div>
</div>
```

### Why These Feel "Real"

- **Shadow Inversion:** On click (`whileTap`), the box-shadow switches from external (pushing out) to inset (pushing in).
- **Vertical Translation:** Moving the button down by exactly `4px` mimics the physical travel of a mechanical switch.
- **The Bezel Effect:** `border-t` and `border-l` with a lighter color (`white/60`) creates a specular highlight on the top-left edge, making buttons look 3D.
- **Functional Labels:** Labels are *under* the button, not on it — mimicking real hardware where instructions are silk-screened onto the chassis.

---

## 9. BraunMarkdownModal Component

Blends the heavy, solid "plastic" feel of the hardware with a "Glassmorphic" overlay — like a thin, frosted acrylic plate placed over the device.

In the Braun world, overlays are treated like technical schematics: high-blur backdrop, thin white border to simulate light catching the edge, and subtle "mounting" details (like small screw heads).

### Code

```tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { XIcon } from 'lucide-react';

interface MarkdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
}

export default function BraunMarkdownModal({ isOpen, onClose, content }: MarkdownModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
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
            <header className="flex justify-between items-center px-8 py-4 border-b border-black/5 bg-white/30">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-braun-gray uppercase tracking-widest">Document Preview</span>
                <span className="text-xs font-bold text-braun-black">OUTPUT_FORMAT: MARKDOWN.md</span>
              </div>
              
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-braun-casing-dark/50 flex items-center justify-center hover:bg-braun-red hover:text-white transition-colors shadow-sm"
              >
                <XIcon size={16} />
              </button>
            </header>

            {/* Scrollable Markdown Content */}
            <div className="flex-1 overflow-y-auto p-8 prose prose-slate prose-sm max-w-none">
              {/* This is where your parsed Markdown would go */}
              <div className="font-sans text-braun-black space-y-4">
                 {content || "No content generated yet..."}
              </div>
            </div>

            {/* Corner 'Screw' Details (Purely Aesthetic) */}
            <div className="absolute top-3 left-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />
            <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />
            <div className="absolute bottom-3 left-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />
            <div className="absolute bottom-3 right-3 w-1.5 h-1.5 rounded-full bg-black/10 shadow-inner" />

            {/* Footer Control */}
            <footer className="px-8 py-4 bg-white/20 border-t border-black/5 flex justify-end">
               <button className="px-6 py-2 bg-braun-black text-white rounded-md text-[10px] font-bold uppercase tracking-widest hover:bg-braun-gray transition-colors">
                 Confirm Export
               </button>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
```

### Why This Fits the Design System

- **Frosted Acrylic Texture:** `bg-white/70` with `backdrop-blur-xl` creates the illusion of thick, translucent plastic/glass.
- **Edge Highlights:** `border border-white/40` acts as a light catcher, making the "glass" look like it has physical thickness.
- **The "Screws":** Small 1.5px circles in the corners suggest the interface is "assembled" rather than just rendered.
- **Typography Contrast:** The `prose` class (from Tailwind Typography) with the clean Helvetica/Inter stack keeps it looking like a technical manual.

---

## 10. Summary

A complete toolkit for an AI agent to build the Crawler dashboard:

| Component | Purpose |
|---|---|
| **Tailwind Config** | Colors, 3D shadows, and hardware typography |
| **Global Styles** | Physical desk-surface background and light-mode rules |
| **The Chassis** | Main device container with heavy drop shadows |
| **The Toggle** | Spring-loaded logic for format selection |
| **The Clock** | Analog status indicator with "sweep" vs "tick" physics |
| **The Terminal** | Recessed CRT-style display for crawl logs |
| **Action Buttons** | Chunky, physical inputs with active state translation |
| **The Modal** | Translucent glass overlay for data preview |
