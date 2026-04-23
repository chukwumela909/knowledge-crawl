'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface BraunClockProps {
  isCrawling?: boolean;
}

export default function BraunClock({ isCrawling = false }: BraunClockProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    // Only set time on client side to avoid hydration mismatch
    setTime(new Date());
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
