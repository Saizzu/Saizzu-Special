import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Minimize2 } from 'lucide-react';
import DATA from '../data.js';

const SKETCHFAB_EMBED_URL =
  'https://sketchfab.com/models/a44611f6fb6b41fca7f194d606621812/embed?autostart=1&transparent=1&ui_theme=dark&ui_infos=0&ui_watermark=0&ui_watermark_link=0&ui_help=0&ui_settings=0&ui_inspector=0&ui_vr=0&ui_ar=0&ui_annotations=0&ui_stop=0&ui_controls=0&ui_fullscreen=0';

function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const SEALED_SPARKS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(seededRandom(i * 7 + 1) * 92 + 4).toFixed(1)}%`,
  top: `${(seededRandom(i * 7 + 2) * 88 + 6).toFixed(1)}%`,
  size: 2 + Math.round(seededRandom(i * 7 + 3) * 3),
  isGold: i % 3 === 0,
  delay: (seededRandom(i * 7 + 4) * 3).toFixed(2),
  duration: (2.8 + seededRandom(i * 7 + 5) * 2.5).toFixed(2),
}));

export default function ParticleRoseSurprise() {
  const roseConfig = DATA.particleRoseConfig || {};
  const [opened, setOpened] = useState(false);
  const [embedLoaded, setEmbedLoaded] = useState(false);
  const [playKey, setPlayKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const onFullscreenChange = () => {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      setIsFullscreen(Boolean(fsEl && containerRef.current && fsEl === containerRef.current));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    };
  }, []);

  const handleOpen = () => {
    setOpened(true);
    setEmbedLoaded(false);
    setPlayKey((k) => k + 1);
  };

  const handleReplay = () => {
    setEmbedLoaded(false);
    setPlayKey((k) => k + 1);
  };

  const handleToggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if (fsEl) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } catch {
      // Ignore fullscreen denial on restricted browsers
    }
  };

  const whatsappMessage = encodeURIComponent(
    roseConfig.whatsappText ||
      'Mudassir!! 🌹✨ I just opened the 3D Rose Surprise on our page and my heart is melting! Thank you for making me feel so special, I love you so much! ❤️'
  );

  return (
    <section
      id="particle-rose-surprise"
      data-testid="particle-rose-section"
      className="section-dark py-14 sm:py-24 px-4 sm:px-6 relative overflow-hidden scroll-mt-12"
    >
      <div className="max-w-3xl mx-auto relative z-10">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="sealed-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.45 }}
              data-testid="particle-rose-sealed"
              className="relative overflow-hidden bg-[#060811] border border-rose-500/35 rounded-3xl p-8 sm:p-12 text-center shadow-2xl"
            >
              {/* Floating Red & Gold Stardust Sparks */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                {SEALED_SPARKS.map((sp) => (
                  <span
                    key={sp.id}
                    className="absolute rounded-full animate-pulse"
                    style={{
                      left: sp.left,
                      top: sp.top,
                      width: `${sp.size}px`,
                      height: `${sp.size}px`,
                      backgroundColor: sp.isGold ? '#fde047' : '#fb7185',
                      boxShadow: sp.isGold
                        ? '0 0 10px 2px rgba(253, 224, 71, 0.75)'
                        : '0 0 10px 2px rgba(251, 113, 133, 0.8)',
                      animationDelay: `${sp.delay}s`,
                      animationDuration: `${sp.duration}s`,
                    }}
                  />
                ))}
              </div>

              <div className="relative z-10 flex flex-col items-center">
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase bg-rose-500/15 border border-rose-400/40 text-rose-200 mb-5">
                  {roseConfig.badge || '✨ A Little Magic Just For You'}
                </span>

                <div className="text-4xl sm:text-5xl mb-3 select-none">🎁</div>

                <h2 className="font-display text-2xl sm:text-4xl font-bold text-white mb-3">
                  {roseConfig.sealedTitle || 'Surprise For You, Saizzu 🌹'}
                </h2>

                <p className="text-sm sm:text-base text-rose-200/80 max-w-md mb-8 leading-relaxed">
                  {roseConfig.sealedSubtitle ||
                    'Tap below to watch thousands of glowing particles come together just for you...'}
                </p>

                <button
                  type="button"
                  data-testid="particle-rose-open-btn"
                  onClick={handleOpen}
                  className="px-7 py-4 rounded-2xl bg-gradient-to-r from-rose-600 via-pink-600 to-rose-500 hover:from-rose-500 hover:to-pink-500 text-white font-semibold text-sm sm:text-base shadow-[0_0_32px_rgba(244,63,94,0.65)] hover:shadow-[0_0_45px_rgba(244,63,94,0.85)] border border-rose-300/40 active:scale-95 transition-all"
                >
                  {roseConfig.ctaLabel || 'Tap to Open Your Surprise ✨'}
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="revealed-rose"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              data-testid="particle-rose-revealed"
              className="flex flex-col items-center gap-6"
            >
              {/* Interactive Sketchfab 3D Rose Embed on Deep Midnight Backdrop */}
              <div
                ref={containerRef}
                className={`relative w-full ${
                  isFullscreen ? 'h-screen rounded-none border-0' : 'h-[420px] sm:h-[500px] rounded-2xl border border-rose-500/35'
                } overflow-hidden bg-[#060811] bg-[radial-gradient(circle_at_center,#1a0a16_0%,#060811_78%)] shadow-2xl`}
              >
                {!embedLoaded && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-rose-200/80 text-sm pointer-events-none">
                    <span className="text-3xl animate-pulse">🌹</span>
                    <span>Preparing your 3D Rose... ✨</span>
                  </div>
                )}

                <iframe
                  key={playKey}
                  title="3D Rose Surprise for Saizzu"
                  src={SKETCHFAB_EMBED_URL}
                  data-testid="particle-rose-iframe"
                  onLoad={() => setEmbedLoaded(true)}
                  className="w-full h-full border-0 relative z-10"
                  allow="autoplay; fullscreen; xr-spatial-tracking"
                  allowFullScreen
                />

                {/* Minimal Custom Fullscreen Button Only */}
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  data-testid="particle-rose-fullscreen-btn"
                  aria-label={isFullscreen ? 'Exit Fullscreen' : 'Toggle Fullscreen'}
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                  className="absolute bottom-3 right-3 z-20 p-2.5 rounded-xl bg-black/60 hover:bg-rose-600/80 text-white/90 hover:text-white border border-white/15 backdrop-blur-md transition active:scale-95"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Heartfelt Dedication Message Card */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.35 }}
                className="w-full rounded-3xl p-6 sm:p-8 text-center bg-white/85 backdrop-blur-md text-stone-900 dark:bg-slate-900/75 dark:text-rose-100 border border-white/60 dark:border-rose-500/30 shadow-2xl"
              >
                <h3 className="font-display text-xl sm:text-3xl font-bold text-rose-700 dark:text-rose-200 mb-3">
                  {roseConfig.dedicationHeading ||
                    'Even made of stardust, every particle leads back to you ❤️'}
                </h3>

                <p className="text-sm sm:text-base leading-relaxed text-stone-700 dark:text-rose-100/90 max-w-xl mx-auto mb-6">
                  {roseConfig.dedicationMessage ||
                    'Just like thousands of tiny sparks come together to form this rose, every little moment with you comes together to make my whole world complete. No matter the miles between Bengaluru and Ranchi, you will always be my favorite miracle, Saizzu. 🌹✨'}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    data-testid="particle-rose-replay-btn"
                    onClick={handleReplay}
                    className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-rose-600/15 hover:bg-rose-600/25 dark:bg-white/10 dark:hover:bg-white/20 text-rose-700 dark:text-rose-100 border border-rose-500/35 dark:border-white/20 font-semibold text-sm active:scale-95 transition-all"
                  >
                    Replay Magic ✨
                  </button>

                  <a
                    href={`https://wa.me/${DATA.whatsappNumber}?text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="particle-rose-whatsapp-btn"
                    className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-900/30 active:scale-95 transition-all inline-flex items-center justify-center gap-1.5"
                  >
                    Send Love to Mudassir on WhatsApp 💌
                  </a>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
