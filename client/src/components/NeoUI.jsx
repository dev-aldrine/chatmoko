import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * NeoButton Component
 * Mechanical press feel with thick 4px black borders & hard offset box shadow
 */
export function NeoButton({
  children,
  variant = 'accent', // 'accent' | 'secondary' | 'muted' | 'white' | 'dark' | 'ghost'
  size = 'md', // 'sm' | 'md' | 'lg' | 'icon'
  className,
  disabled,
  onClick,
  type = 'button',
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-black uppercase tracking-wider transition-all select-none focus:outline-none neo-press neo-border';

  const variantStyles = {
    accent: 'bg-neo-accent text-white hover:bg-[#ff5252] neo-shadow',
    secondary: 'bg-neo-secondary text-neo-ink hover:bg-[#ffcf10] neo-shadow',
    muted: 'bg-neo-muted text-neo-ink hover:bg-[#b09efb] neo-shadow',
    white: 'bg-white text-neo-ink hover:bg-neutral-100 neo-shadow',
    dark: 'bg-black text-white hover:bg-neutral-900 shadow-[8px_8px_0px_0px_#FFD93D]',
    ghost: 'bg-transparent text-neo-ink border-2 border-transparent hover:border-black hover:bg-white/60 neo-shadow-sm',
  };

  const sizeStyles = {
    sm: 'h-10 px-4 text-xs',
    md: 'h-12 sm:h-14 px-5 text-sm sm:text-base',
    lg: 'h-14 sm:h-16 px-7 text-base sm:text-lg',
    icon: 'h-12 w-12 sm:h-14 sm:w-14 p-0',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        baseStyles,
        variantStyles[variant],
        sizeStyles[size],
        disabled && 'opacity-50 cursor-not-allowed transform-none shadow-none pointer-events-none',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * NeoCard Component
 * Container with thick border, hard shadow and optional hover lift effect
 */
export function NeoCard({
  children,
  className,
  variant = 'white',
  shadow = 'normal', // 'sm' | 'normal' | 'lg' | 'xl' | 'none'
  hoverEffect = false,
  ...props
}) {
  const variantStyles = {
    white: 'bg-white text-neo-ink',
    canvas: 'bg-neo-canvas text-neo-ink',
    secondary: 'bg-neo-secondary text-neo-ink',
    accent: 'bg-neo-accent text-white',
    muted: 'bg-neo-muted text-neo-ink',
    dark: 'bg-black text-white',
  };

  const shadowStyles = {
    none: '',
    sm: 'neo-shadow-sm',
    normal: 'neo-shadow',
    lg: 'neo-shadow-lg',
    xl: 'neo-shadow-xl',
  };

  return (
    <div
      className={cn(
        'neo-border p-4 sm:p-6 relative',
        variantStyles[variant],
        shadowStyles[shadow],
        hoverEffect && 'neo-card-lift',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * NeoBadge Component
 * Rotated or straight sticker tag
 */
export function NeoBadge({
  children,
  variant = 'secondary',
  className,
  rotate = 'none', // '-2' | '2' | '-3' | '3' | 'none'
  pill = false,
}) {
  const variantStyles = {
    accent: 'bg-neo-accent text-white',
    secondary: 'bg-neo-secondary text-neo-ink',
    muted: 'bg-neo-muted text-neo-ink',
    white: 'bg-white text-neo-ink',
    dark: 'bg-black text-white',
  };

  const rotateStyles = {
    none: '',
    '-1': '-rotate-1',
    '1': 'rotate-1',
    '-2': '-rotate-2',
    '2': 'rotate-2',
    '-3': '-rotate-3',
    '3': 'rotate-3',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1 font-black text-xs uppercase tracking-widest neo-border border-2 neo-shadow-sm',
        pill ? 'rounded-full' : 'rounded-none',
        variantStyles[variant],
        rotateStyles[rotate],
        className
      )}
    >
      {children}
    </span>
  );
}

/**
 * NeoInput Component
 * High contrast input with yellow focus fill and hard shadow
 */
export function NeoInput({
  className,
  ...props
}) {
  return (
    <input
      className={cn(
        'w-full h-12 sm:h-14 px-4 font-bold text-base sm:text-lg bg-white text-neo-ink neo-border placeholder:text-black/40 focus:bg-neo-secondary focus:shadow-neo-sm focus:outline-none transition-colors duration-100',
        className
      )}
      {...props}
    />
  );
}
