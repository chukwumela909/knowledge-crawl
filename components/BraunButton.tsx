'use client';

import { ReactNode } from 'react';
import { playMechanicalClick, playMechanicalRelease } from '../lib/haptics';

interface BraunButtonProps {
  children?: ReactNode;
  label: string;
  variant?: 'primary' | 'secondary' | 'utility';
  shape?: 'square' | 'circle';
  onClick?: () => void;
  icon?: ReactNode;
  disabled?: boolean;
}

export default function BraunButton({ children, label, variant = 'secondary', shape = 'square', onClick, icon, disabled = false }: BraunButtonProps) {
  
  const variantStyles = {
    primary: "bg-[var(--color-braun-orange)] text-white shadow-[var(--shadow-btn-orange-up)] border-orange-400/20",
    secondary: "bg-[var(--color-braun-casing)] text-[var(--color-braun-black)] shadow-[var(--shadow-btn-up)] border-white/60",
    utility: "bg-[var(--color-braun-gray)] text-white shadow-[var(--shadow-btn-up)] border-white/10 opacity-90",
  };

  const shapeStyles = shape === 'circle' ? 'rounded-full' : 'rounded-2xl';
  const sizeStyles = shape === 'circle' ? 'w-14 h-14 sm:w-20 sm:h-20' : 'w-16 h-16 sm:w-24 sm:h-24';

  const handleClick = () => {
    if (disabled) return;
    playMechanicalClick();
    setTimeout(() => playMechanicalRelease(), 80);
    onClick?.();
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={handleClick}
        disabled={disabled}
        className={`
          relative flex flex-col items-center justify-center gap-1
          border-t-[1.5px] border-l-[1.5px]
          transition-all duration-100 ease-out
          active:translate-y-1 active:scale-[0.98] active:shadow-[var(--shadow-btn-down)]
          disabled:opacity-40 disabled:cursor-not-allowed disabled:active:translate-y-0 disabled:active:scale-100
          ${sizeStyles} ${shapeStyles} ${variantStyles[variant]}
        `}
        style={{ WebkitTapHighlightColor: 'transparent', touchAction: 'manipulation' }}
      >
        {/* Subtle Matte Texture Overlay */}
        <div className={`absolute inset-0 ${shapeStyles} opacity-20 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSJ0cmFuc3BhcmVudCIvPgo8Y2lyY2xlIGN4PSIxIiBjeT0iMSIgcj0iMSIgZmlsbD0icmdiYSgwLDAsMCwwLjE1KSIvPgo8Y2lyY2xlIGN4PSIzIiBjeT0iMyIgcj0iMSIgZmlsbD0icmdiYSgwLDAsMCwwLjAyKSIvPgpcPC9zdmc+')]`}></div>
        
        {icon && <div className="text-2xl mb-1">{icon}</div>}
        
        <span className="text-[14px] font-black tracking-tight uppercase">
          {children}
        </span>

        {variant === 'primary' && (
          <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-white/40" />
        )}
      </button>

      <span className="text-[9px] font-bold text-[var(--color-braun-gray)] uppercase tracking-[0.2em]">
        {label}
      </span>
    </div>
  );
}
