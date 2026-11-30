import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import DATA from '../data.js';
import MoodHistory, { loadMoods, saveMood, clearMoods } from './MoodHistory';

const FROM = [251, 113, 133];
const TO = [220, 20, 60];
const THUMB = 44;

const mix = (t) => `rgb(${FROM.map((c, i) => Math.round(c + (TO[i] - c) * t)).join(',')})`;

export default function AngryBirdSlider() {
  const { title, subtitle, levels } = DATA.angryBirdSliderConfig;
  const [value, setValue] = useState(10);
  const level = levels.find((l) => value <= l.max) || levels[levels.length - 1];
  const tint = mix(value / 100);
  const unlocked = value >= 80;
  const [moods, setMoods] = useState(loadMoods);

  const sendMood = () => {
    confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 }, colors: ['#DC143C', '#FB7185', '#FDE047'] });
    setMoods(saveMood({ value, label: level.label, emoji: level.emoji, ts: Date.now() }));
    const bribe = unlocked
      ? `\n\n🍮👑 Emergency Peace-Offering Pass UNLOCKED: Unlimited Brown Gulab Jamun + Soanpapdi + 100% Argument-Win Pass!\n\nDeliver the bribe ASAP or face more gussa 😤💕`
      : `\n\n${level.reaction}`;
    const msg = `Hey Mudassir! ${level.emoji} My Angry Bird Mood Meter says I'm ${value}% mad right now (${level.label})!${bribe}`;
    window.open(`https://api.whatsapp.com/send?phone=${DATA.whatsappNumber}&text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="angry-bird" data-testid="angry-bird-section" className="section-dark py-14 sm:py-24 px-3 sm:px-6 relative overflow-hidden text-center scroll-mt-12">
      <div className="max-w-2xl mx-auto relative z-10 flex flex-col items-center">
        <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-2 sm:mb-3">
          <span className="pill-badge pill-badge-rose text-xs"><span>🌡️</span> GUSSA-O-METER</span>
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="font-display text-2xl sm:text-4xl md:text-5xl font-bold text-white dark:text-gradient-gold mb-2 sm:mb-3 drop-shadow-sm">
          {title}
        </motion.h2>
        <motion.p initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="font-hand text-lg sm:text-xl text-white/90 dark:text-warm-200 mb-8 sm:mb-10 max-w-lg">
          {subtitle}
        </motion.p>

        <div className="w-full rounded-3xl p-5 sm:p-8 bg-white/85 backdrop-blur-md text-stone-900 dark:bg-slate-900/75 dark:text-rose-100 border border-white/40 dark:border-indigo-400/25 shadow-2xl">
          <div className="flex items-end justify-between mb-5">
            <span className="text-xs font-mono uppercase tracking-wider font-bold text-stone-500 dark:text-rose-200/70">Anger Level</span>
            <span data-testid="angry-bird-percentage" className="font-display text-4xl sm:text-5xl font-bold tabular-nums transition-colors duration-300" style={{ color: tint }}>
              {value}%
            </span>
          </div>

          <div className="relative h-12 mb-2">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 rounded-full bg-stone-200 dark:bg-white/10 overflow-hidden">
              <div className="h-full rounded-full transition-[width] duration-75" style={{ width: `${value}%`, background: `linear-gradient(90deg, rgb(${FROM.join(',')}), ${tint})` }} />
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              data-testid="angry-bird-slider"
              aria-label="Anger level"
              className="mood-range absolute inset-0 w-full h-full"
            />
            <span
              data-testid="angry-bird-thumb-emoji"
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 text-4xl leading-none pointer-events-none select-none drop-shadow-md"
              style={{ left: `calc(${value}% + ${(0.5 - value / 100) * THUMB}px)` }}
            >
              <motion.span key={level.emoji} className="inline-block" initial={{ scale: 0.4, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}>
                {level.emoji}
              </motion.span>
            </span>
          </div>
          <div data-testid="angry-bird-end-labels" className="flex justify-between text-[10px] sm:text-xs font-mono text-stone-500 dark:text-rose-200/60 mt-5 mb-6">
            <span>🥰 Angel</span><span>🌋 Volcano</span>
          </div>

          <div
            data-testid="angry-bird-reaction-card"
            className="rounded-2xl p-4 sm:p-5 text-left border-2 transition-colors duration-500"
            style={{ borderColor: tint, background: `${tint.replace('rgb', 'rgba').replace(')', ',0.1)')}` }}
          >
            <AnimatePresence mode="wait">
              <motion.div key={level.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                <p data-testid="angry-bird-level-label" className="font-display text-lg sm:text-xl font-bold mb-1" style={{ color: tint }}>
                  {level.emoji} {level.label}
                </p>
                <p data-testid="angry-bird-reaction" className="text-sm sm:text-base text-stone-700 dark:text-rose-100/90">{level.reaction}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {unlocked && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, height: 0 }}
                animate={{ opacity: 1, scale: 1, height: 'auto' }}
                exit={{ opacity: 0, scale: 0.9, height: 0 }}
                className="overflow-hidden"
              >
                <div data-testid="angry-bird-bribe-card" className="mt-5 rounded-2xl p-5 bg-gradient-to-br from-amber-300 via-rose-500 to-red-700 text-white shadow-[0_0_40px_rgba(220,20,60,0.55)] border border-amber-200/60">
                  <p className="text-xs font-mono uppercase tracking-widest font-bold text-amber-100 mb-1">Unlocked at {value}% gussa</p>
                  <p className="font-display text-xl sm:text-2xl font-bold mb-2">Emergency Peace-Offering Pass 🍮👑</p>
                  <p className="text-sm text-white/95 mb-4">Unlimited Brown Gulab Jamun + Soanpapdi + 100% Argument-Win Pass. Redeemable instantly, no questions asked.</p>
                  <button
                    type="button"
                    data-testid="angry-bird-send-whatsapp"
                    onClick={sendMood}
                    className="w-full py-3.5 rounded-2xl bg-stone-950/85 hover:bg-stone-950 text-white font-semibold text-sm sm:text-base active:scale-[0.98] transition-all"
                  >
                    Send Mood & Claim Bribe on WhatsApp 💌
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!unlocked && (
            <button
              type="button"
              data-testid="angry-bird-send-mood"
              onClick={sendMood}
              className="w-full mt-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm sm:text-base shadow-xl shadow-emerald-900/30 active:scale-[0.98] transition-all"
            >
              Send My Mood on WhatsApp 💌
            </button>
          )}

          <MoodHistory moods={moods} onClear={() => setMoods(clearMoods())} />
        </div>
      </div>
    </section>
  );
}
