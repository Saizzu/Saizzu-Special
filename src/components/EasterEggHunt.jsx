import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import DATA from '../data.js';

const MONOGRAM_CLUES = [
  { id: 'egg-1', letter: 'S', hint: '1. Glowing near the top welcome banner (Letter "S") 💌' },
  { id: 'egg-2', letter: 'M', hint: '2. Hiding near our Bengaluru–Ranchi distance bridge (Letter "M") 🌉' },
  { id: 'egg-3', letter: 'S♥M', hint: '3. Blooming near the midnight rose garden (Letter "S♥M") 🌹' },
  { id: 'egg-4', letter: 'S', hint: '4. Sparkling beside our soundtrack playlist (Letter "S") 🎶' },
  { id: 'egg-5', letter: 'M', hint: '5. Tucked close to the Secret Time Capsule (Letter "M") ⏳' },
];

export function EasterEggTracker() {
  const secrets = DATA.easterEggSecrets || [];
  const [foundEggs, setFoundEggs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('saizzu_found_eggs') || '[]');
    } catch {
      return [];
    }
  });
  const [showDrawer, setShowDrawer] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      try {
        setFoundEggs(JSON.parse(localStorage.getItem('saizzu_found_eggs') || '[]'));
      } catch {}
    };
    window.addEventListener('saizzu_egg_found', handleUpdate);
    return () => window.removeEventListener('saizzu_egg_found', handleUpdate);
  }, []);

  const openSecret = (sec) => {
    window.dispatchEvent(new CustomEvent('saizzu_open_secret', { detail: sec }));
  };

  const claimOnWhatsApp = (secret) => {
    const text = secret.whatsappText || `Hey Mudassir! ❤️ I found ${secret.title} on our page and I'm claiming it right now! ✨`;
    window.open(`https://api.whatsapp.com/send?phone=${DATA.whatsappNumber}&text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const resetHunt = () => {
    localStorage.removeItem('saizzu_found_eggs');
    setFoundEggs([]);
    window.dispatchEvent(new Event('saizzu_egg_found'));
  };

  const foundCount = foundEggs.length;

  return (
    <div className="w-full max-w-lg mx-auto my-8 px-4 sm:px-6 py-4 rounded-3xl bg-white/15 dark:bg-slate-900/85 backdrop-blur-xl border border-white/20 dark:border-rose-400/30 shadow-2xl text-center text-white relative z-20">
      {/* Top Header & Toggle */}
      <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
        <button
          type="button"
          onClick={() => setShowDrawer(!showDrawer)}
          className="text-xs sm:text-sm font-mono font-bold text-amber-300 hover:text-amber-200 transition-colors flex items-center gap-1.5 cursor-pointer active:scale-95"
        >
          <span>✨</span>
          <span className="underline decoration-dotted underline-offset-2">Secret S &amp; M Hunt: {foundCount} / {secrets.length} ✨</span>
          <span className="text-[10px] bg-amber-400/20 px-2 py-0.5 rounded-full text-amber-200 font-normal">
            {showDrawer ? 'Close Clues ▴' : 'View Clues ▾'}
          </span>
        </button>

        <span className="text-xs font-mono bg-rose-500/25 px-2.5 py-0.5 rounded-full border border-rose-300/40 text-rose-200 font-semibold">
          {foundCount === secrets.length ? '🎉 All Found!' : `${secrets.length - foundCount} Left`}
        </span>
      </div>

      {/* Sweet Subtitle */}
      <p className="text-[11px] sm:text-xs font-hand text-rose-100/90 mb-3 text-left">
        Find all 5 hidden "S" &amp; "M" letters delicately tucked across the page to unlock special surprises from Mudassir!
      </p>

      {/* 5 Token Badges Row */}
      <div className="flex items-center justify-center gap-2 flex-wrap mb-2">
        {secrets.map((sec, idx) => {
          const isFound = foundEggs.includes(sec.id);
          const clue = MONOGRAM_CLUES[idx] || { letter: 'S' };
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => isFound && openSecret(sec)}
              title={isFound ? `Found: ${sec.title} (Click to open reward)` : `Letter '${clue.letter}' locked — tap View Clues!`}
              className={`px-3 py-1.5 rounded-2xl text-xs font-display font-bold transition-all flex items-center gap-1.5 ${
                isFound
                  ? 'bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 shadow-md shadow-amber-400/30 active:scale-95 cursor-pointer'
                  : 'bg-white/10 text-white/40 border border-white/10 cursor-not-allowed'
              }`}
            >
              <span>{isFound ? '✓' : '🔒'}</span>
              <span>Letter "{clue.letter}"</span>
            </button>
          );
        })}
      </div>

      {/* Clues & Collected Rewards Drawer */}
      <AnimatePresence>
        {showDrawer && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mt-4 pt-4 border-t border-white/15 text-left text-xs space-y-3"
          >
            <span className="block font-mono uppercase tracking-wider text-[11px] text-amber-200 font-bold">
              🔍 Section Clues &amp; Unlocked Rewards:
            </span>

            <div className="space-y-2">
              {MONOGRAM_CLUES.map((item, idx) => {
                const secret = secrets[idx];
                const isFound = foundEggs.includes(item.id);

                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-2xl border transition-all ${
                      isFound
                        ? 'bg-emerald-950/40 border-emerald-400/30 text-emerald-100'
                        : 'bg-white/5 border-white/10 text-white/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          isFound ? 'bg-emerald-500 text-slate-950' : 'bg-white/20 text-white/60'
                        }`}>
                          {isFound ? '✓' : idx + 1}
                        </span>
                        <span className="font-mono font-bold text-xs">
                          {isFound ? secret?.title : item.hint}
                        </span>
                      </div>
                      {isFound && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openSecret(secret)}
                            className="px-2 py-0.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-[10px] font-mono"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => claimOnWhatsApp(secret)}
                            className="px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-mono"
                          >
                            Claim 💌
                          </button>
                        </div>
                      )}
                    </div>
                    {isFound && secret?.reward && (
                      <p className="font-hand text-sm text-rose-200 mt-1 pl-6">
                        "{secret.reward}"
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex items-center justify-between text-xs">
              <span className="text-[11px] text-white/50">Look closely along the screen edges for faint, delicate S &amp; M letters!</span>
              <button
                type="button"
                onClick={resetHunt}
                className="text-[11px] font-mono text-rose-300 hover:text-white transition-colors underline"
              >
                Reset Hunt 🔄
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function EasterEggHunt() {
  const secrets = DATA.easterEggSecrets || [];
  const [foundEggs, setFoundEggs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('saizzu_found_eggs') || '[]');
    } catch {
      return [];
    }
  });

  const [activeSecret, setActiveSecret] = useState(null);

  useEffect(() => {
    const handleOpen = (e) => {
      if (e.detail) {
        setActiveSecret(e.detail);
      }
    };
    window.addEventListener('saizzu_open_secret', handleOpen);
    return () => window.removeEventListener('saizzu_open_secret', handleOpen);
  }, []);

  const handleEggClick = (egg) => {
    confetti({
      particleCount: 80,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#F59E0B', '#EC4899', '#8B5CF6', '#10B981'],
    });

    if (!foundEggs.includes(egg.id)) {
      const nextFound = [...foundEggs, egg.id];
      setFoundEggs(nextFound);
      localStorage.setItem('saizzu_found_eggs', JSON.stringify(nextFound));
      window.dispatchEvent(new Event('saizzu_egg_found'));
    }

    setActiveSecret(egg);
  };

  const claimOnWhatsApp = (secret) => {
    const text = secret.whatsappText || `Hey Mudassir! ❤️ I found ${secret.title} on our page and I'm claiming it right now! ✨`;
    window.open(`https://api.whatsapp.com/send?phone=${DATA.whatsappNumber}&text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  // 5 distinct scrollable page positions: Hero, DistanceBridge, RoseGarden, MusicPlayer, TimeCapsule
  // Safe horizontal margins (6%+ from edges) so tokens never clip off-screen on mobile or desktop
  const tokenConfigs = [
    { id: 'egg-1', label: 'S', name: 'Saizzu', top: '6%', right: '6%', delay: 0 },
    { id: 'egg-2', label: 'M', name: 'Mudassir', top: '26%', left: '6%', delay: 0.4 },
    { id: 'egg-3', label: 'S♥M', name: 'Together', top: '46%', right: '7%', delay: 0.8 },
    { id: 'egg-4', label: 'S', name: 'Saizzu', top: '66%', left: '6%', delay: 1.2 },
    { id: 'egg-5', label: 'M', name: 'Mudassir', top: '86%', right: '6%', delay: 1.6 },
  ];

  return (
    <>
      {/* 5 Balanced-Visibility Hidden S & M Letter Tokens */}
      {tokenConfigs.map((item, index) => {
        const secret = secrets[index];
        if (!secret) return null;
        const isDiscovered = foundEggs.includes(secret.id);

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleEggClick(secret)}
            aria-label={`Hidden token ${item.label}`}
            title={isDiscovered ? `Collected: Letter '${item.label}' ✓` : `Click to collect '${item.label}'! ✨`}
            className={`absolute z-40 pointer-events-auto cursor-pointer select-none group touch-manipulation w-9 h-9 flex items-center justify-center bg-transparent border-0 p-0 transition-transform duration-300 ${
              isDiscovered ? '' : 'hover:scale-125 active:scale-95'
            }`}
            style={{
              top: item.top,
              left: item.left,
              right: item.right,
            }}
          >
            {isDiscovered ? (
              /* ── Found state: soft faded emerald with tiny checkmark ── */
              <span className="text-emerald-300/60 dark:text-emerald-400/50 text-xs font-display font-semibold select-none pointer-events-none">
                {item.label}
                <span className="text-[9px] ml-0.5 opacity-50 font-mono">✓</span>
              </span>
            ) : (
              /* ── Unfound state: balanced shimmer at sweet-spot opacity ── */
              <motion.span
                animate={{
                  opacity: [0.5, 0.75, 0.5],
                  scale: [1, 1.06, 1],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: item.delay,
                  ease: 'easeInOut',
                }}
                className="text-base sm:text-lg font-display font-semibold tracking-wide select-none transition-all duration-500 text-white/55 hover:text-white drop-shadow-[0_0_8px_rgba(255,240,245,0.55)] dark:text-amber-200/55 dark:hover:text-amber-200 dark:drop-shadow-[0_0_8px_rgba(253,230,138,0.55)]"
              >
                {item.label}
              </motion.span>
            )}
          </button>
        );
      })}

      {/* Secret Unlocked Modal */}
      <AnimatePresence>
        {activeSecret && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 20 }}
              className="w-full max-w-md p-6 sm:p-8 rounded-3xl bg-slate-900/95 text-white border-2 border-amber-300/70 shadow-[0_0_50px_rgba(251,191,36,0.3)] text-center relative overflow-hidden"
            >
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-amber-400 to-rose-500 flex items-center justify-center text-3xl mb-4 shadow-lg shadow-amber-400/30">
                ✨
              </div>

              <span className="px-3.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold inline-block mb-2">
                SECRET S &amp; M PASS UNLOCKED
              </span>

              <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-3">
                {activeSecret.title}
              </h3>

              <div className="p-4 rounded-2xl bg-white/10 border border-white/15 mb-5 text-left">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-amber-200 mb-1">
                  🎁 Exclusive Romantic Reward:
                </span>
                <p className="font-hand text-lg sm:text-xl text-rose-50 leading-relaxed">
                  "{activeSecret.reward}"
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => claimOnWhatsApp(activeSecret)}
                  className="w-full py-3 rounded-full bg-gradient-to-r from-rose-600 via-pink-600 to-rose-600 hover:from-rose-500 hover:to-pink-500 text-white font-semibold text-xs sm:text-sm shadow-xl shadow-rose-950/40 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <span>Claim on WhatsApp 💌</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSecret(null)}
                  className="w-full sm:w-auto px-5 py-3 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-semibold border border-white/30 transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
