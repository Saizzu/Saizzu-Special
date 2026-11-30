import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import DATA from '../data.js';

export default function ShayariSlotMachine() {
  const slotData = DATA.slotMachineData || {
    reel1: ['You are my...', 'Forever my...', 'My sweetest...', 'Always my...'],
    reel2: ['Rooh-E-Mann ✨', 'Cutest Angry Bird 😤', 'Sukoon & Peace 🕊️', 'Jaan & Babu ❤️', 'Favorite Habit 💫'],
    reel3: ['Today & Always 🌹', 'Beyond Every Mile 🌙', 'In Every Lifetime 💖', 'My Happiest Place 🏡'],
    shayaris: [
      'Door reh kar bhi har pal tere paas rehta hoon, main apni har saans mein tera ehsaas rakhta hoon. ❤️',
      'Teri ek muskurahat se mera poora din sanwar jaata hai, tu saamne ho toh har gham bikhar jaata hai. ✨',
      'Na chaand ki chahat, na sitaron ki farmaish, har janam mein tu mile bas yahi hai meri khwahish. 🌙',
      'Gussa teri naak par aur pyaar teri aankhon mein rehta hai, mera dil toh bas teri hi baaton mein rehta hai. 💖',
    ],
  };

  const [reel1, setReel1] = useState(slotData.reel1[0]);
  const [reel2, setReel2] = useState(slotData.reel2[0]);
  const [reel3, setReel3] = useState(slotData.reel3[0]);
  const [activeShayari, setActiveShayari] = useState(slotData.shayaris[0]);
  const [shayariPoet, setShayariPoet] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinCount, setSpinCount] = useState(0);

  const spinReels = async () => {
    if (isSpinning) return;
    setIsSpinning(true);

    // Fetch live Sunday romantic shayari in background during spin
    let fetchedCouplet = null;
    fetch(`/api/urdu-shayari?occasion=sunday&seed=${Date.now()}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data && data.shayaris && data.shayaris.length > 0) {
          const picked = data.shayaris[Math.floor(Math.random() * data.shayaris.length)];
          fetchedCouplet = picked;
        }
      })
      .catch(() => {});

    let counter = 0;
    const interval = setInterval(() => {
      setReel1(slotData.reel1[Math.floor(Math.random() * slotData.reel1.length)]);
      setReel2(slotData.reel2[Math.floor(Math.random() * slotData.reel2.length)]);
      setReel3(slotData.reel3[Math.floor(Math.random() * slotData.reel3.length)]);
      counter++;

      if (counter >= 14) {
        clearInterval(interval);
        const final1 = slotData.reel1[Math.floor(Math.random() * slotData.reel1.length)];
        const final2 = slotData.reel2[Math.floor(Math.random() * slotData.reel2.length)];
        const final3 = slotData.reel3[Math.floor(Math.random() * slotData.reel3.length)];

        setReel1(final1);
        setReel2(final2);
        setReel3(final3);

        if (fetchedCouplet) {
          setActiveShayari(fetchedCouplet.urduText);
          setShayariPoet(fetchedCouplet.poet);
        } else {
          const finalShayari = slotData.shayaris[Math.floor(Math.random() * slotData.shayaris.length)];
          setActiveShayari(finalShayari);
          setShayariPoet('');
        }

        setIsSpinning(false);
        setSpinCount((c) => c + 1);

        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#EC4899', '#F59E0B', '#8B5CF6', '#10B981'],
        });
      }
    }, 90);
  };

  const shareOnWhatsApp = () => {
    const text = `Hey Mudassir! ❤️ I spun our Compliment & Shayari Machine:\n\n🎰 *Combo:* "${reel1} ${reel2} — ${reel3}"\n\n📜 *Shayari for You:*\n"${activeShayari}"\n\nAlways your Saizzu! 💖`;
    window.open(`https://api.whatsapp.com/send?phone=${DATA.whatsappNumber}&text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="section-dark py-14 sm:py-20 px-3 sm:px-6 relative overflow-hidden text-center">
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[500px] h-[340px] sm:h-[500px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-2xl mx-auto relative z-10 flex flex-col items-center">
        {/* Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-block mb-2 sm:mb-3"
        >
          <span className="pill-badge pill-badge-dark text-xs">
            <span>🎰</span> ROMANTIC COMPLIMENT GENERATOR
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="font-display text-2xl sm:text-4xl font-bold text-white dark:text-gradient-gold mb-2 drop-shadow-sm"
        >
          Compliment &amp; Shayari Slot Machine
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
          className="font-hand text-base sm:text-lg text-white/90 dark:text-warm-200 mb-6 max-w-md"
        >
          Spin the reels to generate a sweet compliment and reveal a special romantic Urdu shayari for today!
        </motion.p>

        {/* Slot Machine Main Frame */}
        <div className="w-full max-w-lg p-6 sm:p-8 rounded-3xl bg-white/15 dark:bg-slate-900/80 backdrop-blur-xl border-2 border-amber-300/50 dark:border-rose-400/30 shadow-2xl relative">
          {/* Top Decorative Lights */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-ping" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-300 animate-ping delay-100" />
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-ping delay-200" />
          </div>

          {/* 3 Reels Display */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6">
            {/* Reel 1 */}
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/20 text-center min-h-[70px] flex items-center justify-center shadow-inner overflow-hidden">
              <motion.span
                key={`${reel1}-${spinCount}`}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="font-hand text-lg sm:text-xl text-rose-200 font-bold"
              >
                {reel1}
              </motion.span>
            </div>

            {/* Reel 2 */}
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/20 text-center min-h-[70px] flex items-center justify-center shadow-inner overflow-hidden">
              <motion.span
                key={`${reel2}-${spinCount}`}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="font-display text-sm sm:text-base text-amber-300 font-bold"
              >
                {reel2}
              </motion.span>
            </div>

            {/* Reel 3 */}
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/20 text-center min-h-[70px] flex items-center justify-center shadow-inner overflow-hidden">
              <motion.span
                key={`${reel3}-${spinCount}`}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="font-hand text-lg sm:text-xl text-purple-200 font-bold"
              >
                {reel3}
              </motion.span>
            </div>
          </div>

          {/* Lever / Spin Button */}
          <button
            type="button"
            onClick={spinReels}
            disabled={isSpinning}
            className={`w-full py-3.5 rounded-2xl font-semibold text-sm shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95 ${
              isSpinning
                ? 'bg-stone-700 text-stone-300 cursor-wait'
                : 'bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 hover:from-amber-300 hover:to-pink-400 text-slate-950 font-bold shadow-amber-400/30'
            }`}
          >
            <span className="text-xl">🎰</span>
            <span>{isSpinning ? 'Spinning Our Love Reels...' : 'Pull Lever / Spin for Love ✨'}</span>
          </button>

          {/* Revealed Shayari Card */}
          <div className="mt-6 pt-5 border-t border-white/10 text-left">
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-200 font-bold block mb-1">
              📜 Romantic Shayari For You:
            </span>
            <div className="p-4 rounded-2xl bg-white/10 dark:bg-slate-950/60 border border-white/15 mb-3 text-center">
              <p
                dir={/[\u0600-\u06FF]/.test(activeShayari) ? "rtl" : "ltr"}
                className={`${
                  /[\u0600-\u06FF]/.test(activeShayari)
                    ? "font-urdu text-xl sm:text-2xl text-amber-100 whitespace-pre-line leading-[2.3]"
                    : "font-hand text-xl text-rose-50 dark:text-rose-100 leading-relaxed"
                }`}
              >
                "{activeShayari}"
              </p>
              {shayariPoet && (
                <span dir="rtl" className="block text-xs font-mono text-rose-200/80 mt-1">
                  — {shayariPoet}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={shareOnWhatsApp}
              className="w-full py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-95 text-white font-medium text-xs border border-white/25 transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              <span>Send This Shayari to Mudassir 💌</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
