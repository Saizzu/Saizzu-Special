import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import DATA from '../data.js';

const SYNODIC = 29.530588853;
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
function phaseName(illum, waxing) {
  if (illum <= 2) return 'New Moon';
  if (illum >= 98) return 'Full Moon';
  const dir = waxing ? 'Waxing' : 'Waning';
  if (illum >= 45 && illum <= 55) return waxing ? 'First Quarter' : 'Last Quarter';
  return `${dir} ${illum < 50 ? 'Crescent' : 'Gibbous'}`;
}
const CRATERS = [[40, 38, 7], [62, 30, 4.5], [55, 58, 9], [33, 64, 5], [70, 66, 4], [46, 78, 3.5], [74, 46, 3], [28, 46, 3.5]];

export function getMoonInfo(date = new Date()) {
  const days = (date.getTime() - KNOWN_NEW_MOON) / 86400000;
  const age = ((days % SYNODIC) + SYNODIC) % SYNODIC;
  const fraction = age / SYNODIC;
  const illumination = Math.round(((1 - Math.cos(2 * Math.PI * fraction)) / 2) * 100);
  const waxing = fraction < 0.5;
  const daysToFull = (((0.5 - fraction) % 1) + 1) % 1 * SYNODIC;
  const nextFull = new Date(date.getTime() + daysToFull * 86400000);
  return { age, fraction, illumination, name: phaseName(illumination, waxing), waxing, daysToFull, nextFull };
}

export const isFullMoon = (moon) => moon.daysToFull < 1 || moon.daysToFull > SYNODIC - 1.5;

function litPath(fraction, cx, cy, r) {
  const waxing = fraction < 0.5;
  const rx = Math.abs(Math.cos(2 * Math.PI * fraction)) * r;
  const gibbous = fraction > 0.25 && fraction < 0.75;
  const outer = waxing ? 1 : 0;
  const inner = waxing ? (gibbous ? 1 : 0) : gibbous ? 0 : 1;
  return `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${outer} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${inner} ${cx} ${cy - r} Z`;
}

function MoonVisual({ fraction }) {
  return (
    <svg viewBox="0 0 100 100" className="w-44 h-44 sm:w-56 sm:h-56" data-testid="same-moon-visual" role="img" aria-label="Tonight's moon">
      <defs>
        <radialGradient id="moonLit" cx="40%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#fffdf3" />
          <stop offset="60%" stopColor="#f1e9cf" />
          <stop offset="100%" stopColor="#cfc4a4" />
        </radialGradient>
        <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="#fef3c7" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fef3c7" stopOpacity="0" />
        </radialGradient>
        <clipPath id="moonDisc"><circle cx="50" cy="50" r="34" /></clipPath>
      </defs>
      <circle cx="50" cy="50" r="50" fill="url(#moonHalo)" className="animate-pulse" />
      <circle cx="50" cy="50" r="34" fill="#1e2440" />
      <path d={litPath(fraction, 50, 50, 34)} fill="url(#moonLit)" />
      <g clipPath="url(#moonDisc)">
        {CRATERS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#8a8068" opacity="0.22" />
        ))}
      </g>
      <circle cx="50" cy="50" r="34" fill="none" stroke="#fef3c7" strokeOpacity="0.18" strokeWidth="0.6" />
    </svg>
  );
}

export default function SameMoonTonight() {
  const config = DATA.sameMoonConfig;
  const moon = useMemo(() => getMoonInfo(new Date()), []);
  const phaseLine = `${moon.name} • ${moon.illumination}% Illuminated`;

  const share = () => {
    const msg = `Hey Mudassir! 🌙 Look up tonight — it's a ${phaseLine}.\n\n${config.city1} 🌃 ↔ 🌙 ↔ 🌃 ${config.city2}\n${config.englishCaption}\n\n${config.urduCouplet}`;
    window.open(`https://api.whatsapp.com/send?phone=${DATA.whatsappNumber}&text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="same-moon" data-testid="same-moon-section" className="section-dark py-14 sm:py-24 px-3 sm:px-6 relative overflow-hidden text-center scroll-mt-12">
      <div className="max-w-2xl mx-auto relative z-10 flex flex-col items-center">
        <motion.div initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-2 sm:mb-3">
          <span className="pill-badge pill-badge-rose text-xs"><span>🔭</span> LIVE SKY • TONIGHT</span>
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="font-display text-2xl sm:text-4xl md:text-5xl font-bold text-white dark:text-gradient-gold mb-8 sm:mb-10 drop-shadow-sm">
          {config.title}
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="w-full rounded-3xl p-6 sm:p-8 bg-stone-950/75 backdrop-blur-md text-white dark:bg-slate-900/75 dark:text-rose-100 border border-white/20 dark:border-indigo-400/25 shadow-2xl flex flex-col items-center"
        >
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
            <MoonVisual fraction={moon.fraction} />
          </motion.div>

          <p data-testid="same-moon-phase" className="font-display text-xl sm:text-2xl font-bold text-amber-200 mt-4">{phaseLine}</p>
          <p className="text-xs font-mono text-white/60 dark:text-rose-100/60 mt-1">Moon age: {moon.age.toFixed(1)} days • {moon.waxing ? 'growing brighter' : 'gently fading'}</p>

          <div data-testid="same-moon-full-countdown" className="mt-4 px-4 py-2.5 rounded-2xl bg-amber-300/10 border border-amber-200/30 text-sm">
            <span className="font-semibold text-amber-200">
              {isFullMoon(moon) ? 'Full moon tonight! 🌕' : `🌕 Next full moon in ${Math.round(moon.daysToFull)} day${Math.round(moon.daysToFull) === 1 ? '' : 's'}`}
            </span>
            <span className="block text-xs text-white/60 dark:text-rose-100/60 mt-0.5">
              {moon.nextFull.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} • let's look up together
            </span>
          </div>

          <div data-testid="same-moon-cities" className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm sm:text-base font-medium">
            <span>{config.city1} 🌃</span><span className="text-rose-300">↔</span><span>🌙</span><span className="text-rose-300">↔</span><span>🌃 {config.city2}</span>
          </div>

          <p data-testid="same-moon-urdu" dir="rtl" lang="ur" className="font-urdu text-lg sm:text-2xl text-rose-100 mt-6 px-1 max-w-full break-words">
            {config.urduCouplet}
          </p>
          <p className="font-hand text-base sm:text-lg text-white/80 dark:text-warm-200 mt-3 max-w-md">{config.englishCaption}</p>

          <button
            type="button"
            data-testid="same-moon-share-whatsapp"
            onClick={share}
            className="w-full mt-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm sm:text-base shadow-xl shadow-emerald-900/40 active:scale-[0.98] transition-all"
          >
            Share Tonight's Moon on WhatsApp 🌙
          </button>
        </motion.div>
      </div>
    </section>
  );
}
