import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DATA from '../data.js';
import { getMoonInfo, isFullMoon } from './SameMoonTonight';

const dismissKey = () => `saizzu_fullmoon_dismissed_${new Date().toDateString()}`;

export default function FullMoonBanner() {
  const forced = new URLSearchParams(window.location.search).has('fullmoon');
  const [visible, setVisible] = useState(() => (forced || isFullMoon(getMoonInfo())) && !localStorage.getItem(dismissKey()));

  const callMe = () => {
    const msg = `Mudassir! 🌕 It's FULL MOON tonight! I'm looking up at it right now from ${DATA.sameMoonConfig.city2} — video call me so we can watch the same moon together 📹❤️`;
    window.open(`https://api.whatsapp.com/send?phone=${DATA.whatsappNumber}&text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const dismiss = () => {
    localStorage.setItem(dismissKey(), '1');
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          data-testid="full-moon-banner"
          className="absolute top-16 sm:top-20 inset-x-0 z-30 flex justify-center px-3 pointer-events-none"
        >
          <div className="w-full max-w-lg pointer-events-auto">
          <div className="relative rounded-3xl p-4 sm:p-5 bg-stone-950/85 backdrop-blur-md border border-amber-200/50 text-white shadow-[0_0_45px_rgba(254,243,199,0.45)] flex items-center gap-3 sm:gap-4">
            <motion.span animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 3, repeat: Infinity }} className="text-4xl sm:text-5xl drop-shadow-[0_0_18px_rgba(254,243,199,0.9)] shrink-0">
              🌕
            </motion.span>
            <div className="flex-1 min-w-0 text-left">
              <p className="font-display text-base sm:text-lg font-bold text-amber-100">It's Full Moon Tonight, Saizzu!</p>
              <p className="text-xs sm:text-sm text-white/80 mb-2.5">Step outside & look up — then video call me so we see it together 📹</p>
              <button type="button" data-testid="full-moon-banner-call" onClick={callMe} className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300 to-rose-400 text-stone-950 text-xs sm:text-sm font-bold active:scale-95 transition-transform">
                Look Up & Video Call Me 🌙
              </button>
            </div>
            <button type="button" data-testid="full-moon-banner-dismiss" onClick={dismiss} aria-label="Dismiss" className="absolute top-2 right-3 text-white/60 hover:text-white text-sm">
              ✕
            </button>
          </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
