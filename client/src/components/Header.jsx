import React from 'react';
import { Users, Lock, Zap } from 'lucide-react';

export function Header({ onlineCount = 0, onHomeClick }) {
  return (
    <header className="w-full bg-white neo-border-2 border-b-4 border-black sticky top-0 z-30 flex-shrink-0">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-2 sm:py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onHomeClick}
            className="bg-neo-secondary px-2 sm:px-2.5 py-0.5 sm:py-1 neo-border neo-shadow-sm rotate-[-2deg] flex items-center gap-1.5 sm:gap-2 cursor-pointer neo-press hover:rotate-0 transition-transform text-left"
            title="Go to Homepage"
          >
            <img
              src="/logo.png"
              alt="ChatMoko"
              className="h-6 w-6 sm:h-8 sm:w-8 object-contain neo-border border-2 bg-[#FFD93D]"
            />
            <span className="font-black text-lg sm:text-2xl tracking-tighter uppercase text-neo-ink">
              CHAT<span className="bg-neo-accent text-white px-1">MOKO</span>
            </span>
          </button>
          <span className="hidden md:inline-block font-black text-xs uppercase bg-black text-white px-2 py-0.5 tracking-wider">
            ANON V1.0
          </span>
        </div>

        {/* Live Users Counter */}
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5 sm:gap-2 bg-neo-canvas px-2 sm:px-3 py-1 sm:py-1.5 neo-border neo-shadow-sm">
            <span className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-[#10B981] animate-pulse neo-border border-2 border-black"></span>
            <span className="font-black text-[11px] sm:text-sm uppercase tracking-wide">
              {onlineCount.toLocaleString()} ONLINE
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export function MarqueeBanner() {
  const baseItems = [
    "chat mo ko?",
    "chat mo siya",
    "chat niya ko?",
    "chat nila ako",
    "cheret",
    "bimbang",
    "utot"
  ];

  // Repeat items 12 times to densely populate wide displays seamlessly
  const repeatedItems = Array.from({ length: 12 }, () => baseItems).flat();

  return (
    <div className="w-full bg-neo-secondary border-y-4 border-black overflow-hidden whitespace-nowrap py-2 flex select-none">
      <div className="flex shrink-0 animate-marquee items-center gap-8 pr-8">
        {repeatedItems.map((text, idx) => (
          <div key={`m1-${idx}`} className="flex items-center gap-2 font-black text-xs sm:text-sm tracking-widest uppercase">
            <span>{text}</span>
            <span className="text-neo-accent">★</span>
          </div>
        ))}
      </div>
      <div className="flex shrink-0 animate-marquee items-center gap-8 pr-8" aria-hidden="true">
        {repeatedItems.map((text, idx) => (
          <div key={`m2-${idx}`} className="flex items-center gap-2 font-black text-xs sm:text-sm tracking-widest uppercase">
            <span>{text}</span>
            <span className="text-neo-accent">★</span>
          </div>
        ))}
      </div>
    </div>
  );
}
