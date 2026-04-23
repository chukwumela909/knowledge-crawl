'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { playToggleClick } from '../lib/haptics';

const options = ['MD', 'JSON'];

export default function BraunToggle() {
  const [index, setIndex] = useState(0);

  const handleToggle = () => {
    playToggleClick();
    setIndex(prev => (prev === 0 ? 1 : 0));
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Label */}
      <span className="text-[10px] font-bold text-[var(--color-braun-gray)] uppercase tracking-widest">
        Output Format
      </span>

      {/* The Track (Physical Recess) */}
      <div 
        onClick={handleToggle}
        onTouchEnd={(e) => { e.preventDefault(); handleToggle(); }}
        style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
        className="relative w-20 sm:w-24 h-10 sm:h-12 bg-[var(--color-braun-casing-dark)] rounded-full cursor-pointer shadow-[var(--shadow-screen-inset)] p-1 sm:p-1.5 overflow-hidden border-2 border-[var(--color-braun-gray)]/10"
      >
        {/* The Slider Knob */}
        <motion.div
           initial={false}
           animate={{ x: index === 0 ? 0 : 36 }}
           transition={{ type: 'spring', stiffness: 800, damping: 15, mass: 2 }}
           className="w-8 h-8 sm:w-9 sm:h-9 bg-white rounded-full shadow-[var(--shadow-btn-up)] flex items-center justify-center border-t border-l border-white/80 relative z-10"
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
