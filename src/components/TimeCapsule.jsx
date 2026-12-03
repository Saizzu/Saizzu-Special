import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import DATA from '../data.js';

const TREAT_OPTIONS = [
  'Dark & Milk Chocolates 🍫',
  'Ice Cream Tub / Cone 🍦',
  'Warm Brown Gulab Jamun 🍮',
  'Soanpapdi 📦',
  'Chicken Biryani 🍗',
  'Panipuri & Chaat 🥟',
  'Extra Long Hugs & Cuddles 🤗',
];

function getWeekOfYear(d) {
  const start = new Date(d.getFullYear(), 0, 1);
  const diff = d - start + (start.getTimezoneOffset() - d.getTimezoneOffset()) * 60000;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(Math.floor(diff / oneDay) / 7);
}

function getNextUnlockCandidate(now) {
  const candidates = [];

  // 1. Next Sunday at 00:00:00
  const nextSunday = new Date(now);
  const daysUntilSunday = (7 - now.getDay()) % 7 || 7;
  nextSunday.setDate(now.getDate() + daysUntilSunday);
  nextSunday.setHours(0, 0, 0, 0);
  candidates.push({
    targetDate: nextSunday,
    label: 'Sunday Special Capsule ✨',
  });

  // 2. Next 15th of the month at 00:00:00
  const next15th = new Date(now);
  if (now.getDate() < 15) {
    next15th.setDate(15);
  } else {
    next15th.setMonth(next15th.getMonth() + 1);
    next15th.setDate(15);
  }
  next15th.setHours(0, 0, 0, 0);
  candidates.push({
    targetDate: next15th,
    label: 'Monthly 15th Care & Pamper Capsule 🧸',
  });

  // 3. Next November 15 at 00:00:00 (month index 10)
  const nextNov15 = new Date(now.getFullYear(), 10, 15, 0, 0, 0);
  if (now > nextNov15) {
    nextNov15.setFullYear(now.getFullYear() + 1);
  }
  candidates.push({
    targetDate: nextNov15,
    label: '15th November Sacred Milestone 💖',
  });

  candidates.sort((a, b) => a.targetDate - b.targetDate);
  return candidates[0];
}

// ── Shuffle utility (Fisher-Yates) ─────────────────────────────
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let ytIframeApiPromise = null;
function loadYouTubeIframeAPI() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytIframeApiPromise) return ytIframeApiPromise;

  ytIframeApiPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    const finish = () => {
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
        return true;
      }
      return false;
    };

    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      finish();
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }

    const poll = setInterval(() => {
      if (finish()) clearInterval(poll);
    }, 150);
    setTimeout(() => clearInterval(poll), 12000);
  });

  return ytIframeApiPromise;
}

export default function TimeCapsule() {
  const [now, setNow] = useState(new Date());
  const [overrideKey, setOverrideKey] = useState(false);
  const [previewMode, setPreviewMode] = useState('pamper'); // 'milestone' | 'pamper' | 'sunday'
  const [milestoneQuoteIndex, setMilestoneQuoteIndex] = useState(0);

  // Interactive treat selection state
  const [selectedTreats, setSelectedTreats] = useState(['Warm Brown Gulab Jamun 🍮']);
  const [customTreat, setCustomTreat] = useState('');

  // ── Smart Card Deck (non-repeating with robust fallback) ──────
  const rawDeck = (DATA.timeCapsuleConfig?.cardDeck && DATA.timeCapsuleConfig.cardDeck.length > 0)
    ? DATA.timeCapsuleConfig.cardDeck
    : (DATA.reasons || []).map((r) => ({
        emoji: r.icon || '💖',
        category: 'Reason I Love You',
        message: r.text,
        title: r.title,
      }));

  const [deck, setDeck] = useState(() => shuffle(rawDeck));
  const [deckIndex, setDeckIndex] = useState(0);
  const currentCard = deck[deckIndex] || rawDeck[0];

  const drawNextCard = () => {
    setDeckIndex((prev) => {
      if (prev + 1 >= deck.length) {
        setDeck(shuffle(rawDeck));
        return 0;
      }
      return prev + 1;
    });
  };

  const shuffleDeck = () => {
    setDeck(shuffle(rawDeck));
    setDeckIndex(0);
  };

  // ── Virtual Hug (3-second hold button with image reveal) ──────
  const [hugProgress, setHugProgress] = useState(0);
  const [hugComplete, setHugComplete] = useState(false);
  const [isHugSongPlaying, setIsHugSongPlaying] = useState(false);
  const hugAudioRef = useRef(null);
  const ytHostRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const ytReadyRef = useRef(false);
  const mp3ReadyRef = useRef(false);
  const mp3FailedRef = useRef(false);
  const isHoldingRef = useRef(false);
  const hugCompleteRef = useRef(false);
  const hugSong = DATA.timeCapsuleConfig?.hugSong;
  const startSec = hugSong?.startTime ?? 30;
  const hugAnimFrameRef = useRef(null);
  const hugStartTimeRef = useRef(null);
  const HUG_DURATION = 3000; // 3 seconds

  // Pre-initialize off-screen YouTube IFrame API player on mount (never display: none)
  useEffect(() => {
    if (!hugSong?.youtubeId) return undefined;
    let destroyed = false;

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (destroyed || !ytHostRef.current || ytPlayerRef.current) return;
        const playerVars = {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          start: startSec,
        };
        if (window.location?.protocol?.startsWith('http')) {
          playerVars.origin = window.location.origin;
        }

        ytPlayerRef.current = new YT.Player(ytHostRef.current, {
          width: '200',
          height: '200',
          videoId: hugSong.youtubeId,
          playerVars,
          events: {
            onReady: (event) => {
              ytReadyRef.current = true;
              try {
                const iframe = event.target.getIframe?.();
                if (iframe) {
                  iframe.setAttribute('allow', 'autoplay; encrypted-media');
                  iframe.setAttribute('tabindex', '-1');
                  iframe.setAttribute('aria-hidden', 'true');
                }
                event.target.mute();
                event.target.setVolume(90);
              } catch {}
            },
            onStateChange: (event) => {
              if (event.data === YT.PlayerState.ENDED && hugCompleteRef.current) {
                setIsHugSongPlaying(false);
              }
            },
          },
        });
      })
      .catch(() => {});

    return () => {
      destroyed = true;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {}
        ytPlayerRef.current = null;
        ytReadyRef.current = false;
      }
    };
  }, [hugSong?.youtubeId, startSec]);

  const startHug = useCallback(() => {
    if (hugCompleteRef.current || isHoldingRef.current) return;
    isHoldingRef.current = true;
    hugStartTimeRef.current = Date.now();

    // ── Synchronous Gesture Unlock at t = 0s (iOS Safari / Android Chrome / Desktop) ──
    const canUseMp3 = Boolean(hugAudioRef.current && hugSong?.mp3Url && !mp3FailedRef.current);
    if (canUseMp3 && hugAudioRef.current) {
      try {
        hugAudioRef.current.muted = true;
        hugAudioRef.current.currentTime = startSec;
        hugAudioRef.current.play().catch(() => {});
      } catch {}
    }

    // Pre-warm off-screen YouTube player synchronously inside touch/pointer gesture
    if ((!canUseMp3 || !mp3ReadyRef.current) && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.mute?.();
        ytPlayerRef.current.seekTo?.(startSec, true);
        ytPlayerRef.current.playVideo?.();
      } catch {}
    }

    const updateProgress = () => {
      if (!hugStartTimeRef.current || !isHoldingRef.current) return;
      const elapsed = Date.now() - hugStartTimeRef.current;
      const pct = Math.min(100, (elapsed / HUG_DURATION) * 100);
      setHugProgress(pct);

      if (pct >= 100) {
        hugStartTimeRef.current = null;
        isHoldingRef.current = false;
        hugCompleteRef.current = true;
        setHugComplete(true);
        setIsHugSongPlaying(true);

        // ── Instant Unmute & Ensure Playback at t = 3.0s ──
        const useLocalMp3 = Boolean(hugAudioRef.current && mp3ReadyRef.current && !mp3FailedRef.current);
        if (useLocalMp3 && hugAudioRef.current) {
          try {
            hugAudioRef.current.muted = false;
            hugAudioRef.current.volume = 0.9;
            if (hugAudioRef.current.paused) {
              hugAudioRef.current.play().catch(() => {});
            }
          } catch {}
          // Pause YouTube if local MP3 is active so they don't overlap
          try {
            ytPlayerRef.current?.pauseVideo?.();
          } catch {}
        } else if (ytPlayerRef.current) {
          try {
            ytPlayerRef.current.unMute?.();
            ytPlayerRef.current.setVolume?.(90);
            if (ytPlayerRef.current.getPlayerState?.() !== 1) {
              ytPlayerRef.current.playVideo?.();
            }
          } catch {}
        }

        confetti({
          particleCount: 90,
          spread: 95,
          origin: { y: 0.6 },
          colors: ['#E11D48', '#FDA4AF', '#FDE68A', '#FB7185', '#A78BFA'],
        });
      } else {
        hugAnimFrameRef.current = requestAnimationFrame(updateProgress);
      }
    };

    hugAnimFrameRef.current = requestAnimationFrame(updateProgress);
  }, [hugSong?.mp3Url, startSec]);

  // ── Toggle Hug Audio (Play / Pause via photo tap) ────────────
  const toggleHugAudio = useCallback(() => {
    setIsHugSongPlaying((prev) => {
      const nextState = !prev;
      const useLocalMp3 = Boolean(hugAudioRef.current && mp3ReadyRef.current && !mp3FailedRef.current);

      if (useLocalMp3 && hugAudioRef.current) {
        try {
          if (nextState) {
            hugAudioRef.current.muted = false;
            hugAudioRef.current.volume = 0.9;
            hugAudioRef.current.play().catch(() => {});
          } else {
            hugAudioRef.current.pause();
          }
        } catch {}
      } else if (ytPlayerRef.current) {
        try {
          if (nextState) {
            ytPlayerRef.current.unMute?.();
            ytPlayerRef.current.setVolume?.(90);
            ytPlayerRef.current.playVideo?.();
          } else {
            ytPlayerRef.current.pauseVideo?.();
          }
        } catch {}
      }

      return nextState;
    });
  }, []);

  const cancelHug = useCallback(() => {
    isHoldingRef.current = false;
    if (hugAnimFrameRef.current) {
      cancelAnimationFrame(hugAnimFrameRef.current);
      hugAnimFrameRef.current = null;
    }
    hugStartTimeRef.current = null;
    if (!hugCompleteRef.current) {
      setHugProgress(0);
      // Cancelled before 3s -> pause & reset to startTime (30s)
      if (hugAudioRef.current) {
        try {
          hugAudioRef.current.pause();
          hugAudioRef.current.currentTime = startSec;
          hugAudioRef.current.muted = true;
        } catch {}
      }
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.pauseVideo?.();
          ytPlayerRef.current.seekTo?.(startSec, true);
        } catch {}
      }
    }
  }, [startSec]);

  useEffect(() => {
    return () => {
      if (hugAnimFrameRef.current) cancelAnimationFrame(hugAnimFrameRef.current);
      if (hugAudioRef.current) {
        try {
          hugAudioRef.current.pause();
        } catch {}
      }
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.pauseVideo?.();
        } catch {}
      }
    };
  }, []);

  // ── Couple Dare / Question Prompts ───────────────────────────
  const dares = DATA.timeCapsuleConfig?.coupleDares || [];
  const [dareIndex, setDareIndex] = useState(() => Math.floor(Math.random() * Math.max(1, dares.length)));
  const [dareRevealed, setDareRevealed] = useState(false);
  const currentDare = dares[dareIndex] || null;

  const nextDare = () => {
    setDareRevealed(false);
    setTimeout(() => {
      setDareIndex((prev) => (prev + 1) % dares.length);
    }, 200);
  };

  const config = DATA.timeCapsuleConfig || {};
  const { specialDates = [], monthlyPamperMessages = [], sundayMessages = [] } = config;

  // Live clock for ticking countdown
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const month = now.getMonth(); // 0-indexed (8 = Sept, 10 = Nov)
  const date = now.getDate();
  const day = now.getDay(); // 0 = Sunday

  // Priority 1 — November 15 Milestone Special Date (Highest Priority)
  const isNov15 = month === 10 && date === 15;
  const isMilestone = isNov15;
  const matchedMilestone = specialDates.find((d) => d.month === 11 && d.day === 15) || specialDates[0];

  // Priority 2 — Monthly 15th Comfort & Pamper Day (if not Nov 15 milestone)
  const isMonthly15th = date === 15 && !isNov15;
  const pamperMsgIndex = monthlyPamperMessages.length
    ? (month + 1) % monthlyPamperMessages.length
    : 0;
  const matchedPamper = monthlyPamperMessages[pamperMsgIndex] || monthlyPamperMessages[0];

  // Priority 3 — Every Sunday
  const isSunday = day === 0;
  const weekIdx = sundayMessages.length ? getWeekOfYear(now) % sundayMessages.length : 0;
  const matchedSunday = sundayMessages[weekIdx] || sundayMessages[0];

  // Determine active unlock state
  const isUnlockedNaturally = isMilestone || isMonthly15th || isSunday;
  const isUnlocked = isUnlockedNaturally || overrideKey;

  // Active occasion identifier
  const activeOccasion = (isMilestone || (overrideKey && previewMode === 'milestone'))
    ? 'nov15'
    : (isMonthly15th || (overrideKey && previewMode === 'pamper'))
    ? 'monthly15'
    : 'sunday';

  // Live Urdu Shayari Fetcher State
  const [liveShayari, setLiveShayari] = useState(null);
  const [isLoadingShayari, setIsLoadingShayari] = useState(false);
  const [shayariSource, setShayariSource] = useState('');

  const fetchFreshShayari = useCallback(async () => {
    setIsLoadingShayari(true);
    try {
      const res = await fetch(`/api/urdu-shayari?occasion=${activeOccasion}&seed=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.shayaris && data.shayaris.length > 0) {
          let seenIds = [];
          try {
            seenIds = JSON.parse(localStorage.getItem('saizzu_seen_capsule_ids') || '[]');
          } catch {}

          let unseen = data.shayaris.filter((s) => !seenIds.includes(s.id));
          if (unseen.length === 0) {
            seenIds = [];
            unseen = data.shayaris;
          }

          const picked = unseen[Math.floor(Math.random() * unseen.length)];
          seenIds.push(picked.id);
          localStorage.setItem('saizzu_seen_capsule_ids', JSON.stringify(seenIds.slice(-30)));

          setLiveShayari(picked);
          setShayariSource(data.source);
          setIsLoadingShayari(false);
          return;
        }
      }
    } catch (e) {
      // offline / local fallback
    }

    // Curated fallback
    const fallbackText =
      activeOccasion === 'nov15'
        ? (matchedMilestone?.quotes?.[0] || matchedMilestone?.message || 'ہزاروں چہروں میں اک تم ہی پر دل آ گیا ہے\nپندرھویں نومبر نے میری دنیا کو سجا دیا ہے')
        : activeOccasion === 'monthly15'
        ? (matchedPamper?.message || 'تیری ہر اک تھکن مری باہوں میں ڈھل جائے\nدعا ہے مری کہ ترے لبوں پر ہنسی کھل جائے')
        : (matchedSunday || 'اتوار کی دھوپ بھی تجھ سے ہی حسیں لگتی ہے\nتیری مسکان مری روح کو چین بخشتی ہے');

    setLiveShayari({
      id: `fallback-${Date.now()}`,
      urduText: fallbackText,
      poet: 'مدثر (برائے سائضو)'
    });
    setShayariSource('curated_nastaliq_vault');
    setIsLoadingShayari(false);
  }, [activeOccasion, matchedMilestone, matchedPamper, matchedSunday]);

  useEffect(() => {
    if (isUnlocked) {
      fetchFreshShayari();
    }
  }, [isUnlocked, activeOccasion, fetchFreshShayari]);

  // Countdown to next unlock
  const nextUnlock = getNextUnlockCandidate(now);
  const diffMs = Math.max(0, nextUnlock.targetDate - now);
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
  const seconds = Math.floor((diffMs / 1000) % 60);

  const toggleTreat = (item) => {
    setSelectedTreats((prev) =>
      prev.includes(item) ? prev.filter((t) => t !== item) : [...prev, item]
    );
  };

  const handleClaimDynamicTreat = () => {
    confetti({
      particleCount: 65,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#FB7185', '#E11D48', '#FCD34D', '#10B981'],
    });

    const activeCapsuleName = isMilestone || (overrideKey && previewMode === 'milestone')
      ? (matchedMilestone ? matchedMilestone.title : 'Milestone Special Date Capsule 💖')
      : isMonthly15th || (overrideKey && previewMode === 'pamper')
      ? 'Monthly 15th Pamper & Comfort Capsule 🧸'
      : 'Sunday Surprise Time Capsule ✨';

    let msg = `Hey Mudassir! ❤️ I opened our *${activeCapsuleName}* on our special page:\n\n`;

    if (selectedTreats.length > 0) {
      msg += `✨ *Cravings & Pamper Treats Picked:*\n${selectedTreats.map((t) => `• ${t}`).join('\n')}\n\n`;
    }

    if (customTreat.trim()) {
      msg += `💌 *Special Wish:* "${customTreat.trim()}"\n\n`;
    }

    msg += `Please spoil me today, my love! Can't wait! 🧸🍫😘`;

    window.open(
      `https://api.whatsapp.com/send?phone=${DATA.whatsappNumber}&text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section className="section-dark py-14 sm:py-24 px-3 sm:px-6 relative overflow-hidden text-center">
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[600px] h-[340px] sm:h-[600px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl mx-auto relative z-10 flex flex-col items-center">
        {/* Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-block mb-2 sm:mb-3"
        >
          <span className="pill-badge pill-badge-dark text-xs">
            <span>⏳</span> OUR TIME-LOCKED VAULT
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="font-display text-2xl sm:text-4xl md:text-5xl font-bold text-white dark:text-gradient-gold mb-2 sm:mb-3 drop-shadow-sm"
        >
          Our Secret Time Capsule
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="font-hand text-lg sm:text-xl text-white/90 dark:text-warm-200 mb-6 sm:mb-8 max-w-lg"
        >
          Locked capsules that open only when the calendar reaches our sacred days
        </motion.p>

        {/* Discreet Master Key Bypass / Preview Controls */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setOverrideKey(!overrideKey)}
            className={`text-xs px-3.5 py-1.5 rounded-full border transition-all flex items-center gap-1.5 ${
              overrideKey
                ? 'bg-amber-400 text-stone-950 border-amber-300 font-semibold shadow-md shadow-amber-400/20'
                : 'bg-stone-900/80 text-white/70 dark:text-warm-300/70 border-white/10 hover:border-amber-400/30'
            }`}
          >
            <span>🗝️</span>
            <span>{overrideKey ? "Preview Mode Active (Unlocked)" : "Preview Unlocked Mode (Mudassir's Key)"}</span>
          </button>

          {overrideKey && (
            <div className="inline-flex rounded-full bg-stone-900 p-0.5 border border-white/10 text-[11px]">
              <button
                onClick={() => setPreviewMode('pamper')}
                className={`px-2.5 py-1 rounded-full ${previewMode === 'pamper' ? 'bg-rose-600 text-white font-bold' : 'text-white/70 dark:text-warm-300'}`}
              >
                15th Pamper
              </button>
              <button
                onClick={() => setPreviewMode('sunday')}
                className={`px-2.5 py-1 rounded-full ${previewMode === 'sunday' ? 'bg-rose-600 text-white font-bold' : 'text-white/70 dark:text-warm-300'}`}
              >
                Sunday
              </button>
              <button
                onClick={() => setPreviewMode('milestone')}
                className={`px-2.5 py-1 rounded-full ${previewMode === 'milestone' ? 'bg-rose-600 text-white font-bold' : 'text-white/70 dark:text-warm-300'}`}
              >
                Milestone
              </button>
            </div>
          )}
        </div>

        {/* ── 1. Capsule Message Vault (Unlocked vs Locked) ── */}
        <div className="w-full max-w-xl mb-10">
          {isUnlocked ? (
            /* ═══ UNLOCKED STATE (Priority 1, 2, or 3) ═══ */
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="glass-card rounded-3xl p-6 sm:p-8 border border-amber-300/40 text-left shadow-2xl relative overflow-hidden"
            >
              {/* Top Shimmer Badge */}
              <div className="flex items-center justify-between mb-4">
                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold">
                  {isMilestone || (overrideKey && previewMode === 'milestone')
                    ? 'PRIORITY 1 • SPECIAL MILESTONE'
                    : isMonthly15th || (overrideKey && previewMode === 'pamper')
                    ? 'PRIORITY 2 • 15TH CARE & PAMPER DAY'
                    : 'PRIORITY 3 • SUNDAY SURPRISE'}
                </span>
                <span className="text-2xl animate-bounce">
                  {isMilestone || (overrideKey && previewMode === 'milestone')
                    ? '💖'
                    : isMonthly15th || (overrideKey && previewMode === 'pamper')
                    ? '🧸'
                    : '✨'}
                </span>
              </div>

              {/* English Occasion Header */}
              <div className="mb-4">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white dark:text-gradient-gold mb-1">
                  {isMilestone || (overrideKey && previewMode === 'milestone')
                    ? 'November 15 — Our Most Special Milestone 💖'
                    : isMonthly15th || (overrideKey && previewMode === 'pamper')
                    ? 'Monthly 15th Care & Pamper Day 🧸'
                    : 'Sunday Special Surprise 🌸'}
                </h3>
                <p className="font-hand text-sm sm:text-base text-rose-200">
                  {isMilestone || (overrideKey && previewMode === 'milestone')
                    ? 'Celebrating our sacred date with timeless love and deep devotion.'
                    : isMonthly15th || (overrideKey && previewMode === 'pamper')
                    ? 'A day dedicated purely to resting, soothing comfort, and your favorite treats.'
                    : 'Relaxing under the Sunday sky with sweet memories and endless love.'}
                </p>
              </div>

              {/* Glowing Urdu Nastaliq Calligraphy Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/75 dark:bg-slate-950/85 border border-amber-300/35 shadow-inner mb-5 text-center relative overflow-hidden">
                <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                  <span className="text-[11px] font-mono text-amber-300 bg-amber-400/15 px-2.5 py-0.5 rounded-full border border-amber-300/30 flex items-center gap-1">
                    <span className="animate-pulse">✨</span>
                    <span>
                      {shayariSource === 'live_rekhta_urdupoint'
                        ? 'Live from Rekhta / UrduPoint ✨'
                        : 'Curated Nastaliq Couplet 📜'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={fetchFreshShayari}
                    disabled={isLoadingShayari}
                    className="text-[11px] font-mono text-rose-200 hover:text-white bg-rose-600/30 hover:bg-rose-600/50 border border-rose-300/30 px-3 py-1 rounded-full transition-all active:scale-95 flex items-center gap-1 shadow-sm"
                  >
                    <span className={isLoadingShayari ? 'animate-spin' : ''}>🔄</span>
                    <span>{isLoadingShayari ? 'Drawing...' : 'Draw Another Surprise ✨'}</span>
                  </button>
                </div>

                <p
                  dir="rtl"
                  lang="ur"
                  className="font-urdu text-xl sm:text-2xl text-amber-100 whitespace-pre-line leading-[2.4] my-2 select-text drop-shadow"
                >
                  {liveShayari?.urduText ||
                    (matchedMilestone?.quotes?.[0] || matchedMilestone?.message)}
                </p>

                {liveShayari?.poet && (
                  <span dir="rtl" className="block text-xs font-mono text-rose-200/90 mt-1">
                    — {liveShayari.poet}
                  </span>
                )}
              </div>

              {/* ── Interactive Treat Selector & Custom Input ── */}
              <div className="mt-5 pt-5 border-t border-white/10 text-left">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono uppercase tracking-wider text-amber-200 dark:text-amber-300 font-bold flex items-center gap-1.5">
                    <span>🎁</span>
                    <span>Pick What You Want to Be Pampered With:</span>
                  </span>
                  {selectedTreats.length > 0 && (
                    <span className="text-[11px] font-mono text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-400/20">
                      {selectedTreats.length} selected
                    </span>
                  )}
                </div>

                {/* Quick-Pick Multi-Select Toggle Pills */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {TREAT_OPTIONS.map((item, idx) => {
                    const isSelected = selectedTreats.includes(item);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleTreat(item)}
                        className={`px-3 py-1.5 rounded-2xl text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md shadow-rose-600/40 ring-2 ring-rose-300/50 scale-[1.02]'
                            : 'bg-white/20 hover:bg-white/30 border border-white/30 text-white dark:bg-white/5 dark:text-warm-200 dark:border-white/10 dark:hover:bg-white/10'
                        }`}
                      >
                        <span>{isSelected ? '✓' : '+'}</span>
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Wish / Craving Text Input */}
                <div className="mb-5">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-white/80 dark:text-warm-300/80 mb-1.5">
                    Or write any custom wish, craving, or mood: 💭
                  </label>
                  <input
                    type="text"
                    value={customTreat}
                    onChange={(e) => setCustomTreat(e.target.value)}
                    placeholder="e.g., Dairy Milk Silk, Butterscotch ice cream, or a late-night walk..."
                    className="w-full px-4 py-2.5 rounded-2xl bg-white/20 border border-white/30 text-white placeholder:text-white/60 dark:bg-stone-900/90 dark:border-white/15 dark:text-warm-100 dark:placeholder-warm-400/40 text-xs sm:text-sm focus:outline-none focus:border-rose-300 dark:focus:border-amber-400/60 focus:ring-1 focus:ring-amber-400/30 transition-all"
                  />
                </div>

                {/* Dynamic WhatsApp Claim Button */}
                <button
                  type="button"
                  onClick={handleClaimDynamicTreat}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 via-pink-600 to-rose-600 hover:from-rose-500 hover:to-pink-500 text-white font-semibold text-xs sm:text-sm shadow-xl shadow-rose-950/40 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                >
                  <span>Claim My Pamper / Special Treat 💌</span>
                </button>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/60 dark:text-warm-300/60">
                <span>Unlocked on {now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                <span className="font-hand text-amber-300 text-sm">Always yours, Mudassir ♥</span>
              </div>
            </motion.div>
          ) : (
            /* ═══ LOCKED STATE: FROSTED GLASS & COUNTDOWN ═══ */
            <div className="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 backdrop-blur-xl text-center relative overflow-hidden shadow-2xl">
              {/* Lock Badge */}
              <div className="w-16 h-16 mx-auto rounded-full bg-stone-900/80 border border-amber-400/30 flex items-center justify-center text-3xl mb-4 shadow-inner">
                🔒
              </div>

              <span className="text-xs font-mono uppercase tracking-widest text-white/90 dark:text-amber-300 font-bold block mb-1">
                CAPSULE CURRENTLY SEALED
              </span>

              <h3 className="font-display text-xl sm:text-2xl font-bold text-white dark:text-white mb-2">
                Time-Locked Love Note
              </h3>

              {/* Softly Blurred Preview Text */}
              <p className="font-hand text-base sm:text-lg text-white/40 dark:text-warm-200/40 select-none blur-[4px] pointer-events-none mb-6">
                "15 November — Woh tareekh jab meri zindagi mein khushiyon ka sabse khoobsurat baab likha gaya... Tum meri har dua ka sabse pyaara jawaab ho..."
              </p>

              {/* Live Ticking Countdown Box */}
              <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-sm mx-auto mb-6">
                {[
                  { val: days, label: 'DAYS' },
                  { val: hours, label: 'HOURS' },
                  { val: minutes, label: 'MINS' },
                  { val: seconds, label: 'SECS' },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="p-2 sm:p-3 rounded-2xl bg-white/20 dark:bg-stone-900/90 border border-white/30 dark:border-amber-400/20 flex flex-col items-center"
                  >
                    <span className="font-mono text-xl sm:text-2xl font-bold text-gradient-gold">
                      {String(item.val).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] font-mono text-white/80 dark:text-warm-400/70">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Subtle Pill Badge for Next Unlock */}
              <div className="inline-flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2 px-4 py-2 rounded-2xl bg-white/20 border border-white/30 text-xs text-white dark:bg-white/5 dark:border-white/10 dark:text-amber-200">
                <div className="flex items-center gap-1.5">
                  <span>Next unlock:</span>
                  <span className="font-bold text-amber-200 dark:text-amber-300">{nextUnlock.label}</span>
                </div>
                <span className="text-[11px] text-white/70 dark:text-rose-200/80">
                  • Unlocks on Sundays, 15th of every month &amp; Nov 15 💖
                </span>
              </div>
            </div>
          )}
        </div>

        {/* ── 2. Love Card Deck (Always Accessible & Fully Rendered) ── */}
        <div className="w-full max-w-xl mb-10">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-mono uppercase tracking-widest text-amber-200 dark:text-amber-300 font-bold flex items-center gap-1.5">
              <span>🃏</span>
              <span className="shimmer-text">Our Love Card Deck</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-200 border border-rose-300/30 animate-pulse hidden sm:inline-block">
                Tap to Flip ✨
              </span>
            </span>
            <span className="text-xs font-mono text-white/80 dark:text-warm-300/80">
              Card {deckIndex + 1} of {deck.length}
            </span>
          </div>

          <div className="relative min-h-[225px] flex items-center justify-center mb-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={deckIndex}
                initial={{ opacity: 0, rotateY: -18, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1, y: 0 }}
                exit={{ opacity: 0, rotateY: 18, scale: 0.92, y: -16 }}
                transition={{ type: "spring", damping: 22, stiffness: 260 }}
                onClick={drawNextCard}
                className="w-full min-h-[225px] p-6 sm:p-8 rounded-3xl cursor-pointer select-none text-center flex flex-col items-center justify-between transition-all bg-white/20 hover:bg-white/25 dark:bg-slate-900/80 backdrop-blur-xl text-white dark:text-rose-50 border border-white/30 dark:border-indigo-400/30 shadow-2xl hover:shadow-[0_20px_50px_rgba(244,63,94,0.45)] hover:-translate-y-1.5 active:scale-[0.98] relative overflow-hidden group romantic-glow-card"
              >
                {/* Floating corner stars */}
                <span className="absolute top-3 left-4 text-xs opacity-70 group-hover:scale-125 transition-transform pointer-events-none">✨</span>
                <span className="absolute top-3 right-4 text-xs opacity-70 group-hover:scale-125 transition-transform pointer-events-none">🌸</span>

                {/* Top Badge & Counter */}
                <div className="w-full flex items-center justify-between mb-3 relative z-10">
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.05 }}
                    className="px-3.5 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-white/25 text-white dark:bg-rose-500/25 dark:text-rose-300 border border-white/40 dark:border-rose-300/40 shadow-sm"
                  >
                    {currentCard.category || 'Love Reason'}
                  </motion.span>
                  <span className="text-xs font-mono font-semibold text-white/90 dark:text-rose-200/80">
                    #{deckIndex + 1}
                  </span>
                </div>

                {/* Card Content with elegant staggered motion */}
                <div className="my-auto py-2 relative z-10">
                  <motion.span
                    initial={{ scale: 0.5, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", damping: 14, stiffness: 220, delay: 0.08 }}
                    className="text-4xl sm:text-5xl mb-3 block drop-shadow-md group-hover:scale-110 transition-transform select-none"
                  >
                    {currentCard.emoji || '💖'}
                  </motion.span>
                  {currentCard.title && (
                    <motion.h4
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 }}
                      className="font-display text-lg sm:text-xl font-bold text-white dark:text-white mb-2"
                    >
                      {currentCard.title}
                    </motion.h4>
                  )}
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.16 }}
                    className="font-hand text-xl sm:text-2xl text-white dark:text-rose-50 leading-relaxed max-w-md mx-auto"
                  >
                    "{currentCard.message}"
                  </motion.p>
                </div>

                {/* Bottom hint with gentle pulse */}
                <span className="text-[11px] font-hand text-white/80 dark:text-rose-300/70 mt-3 select-none flex items-center gap-1.5 relative z-10">
                  <span>✦</span>
                  <span>Tap card or use buttons below to draw another truth</span>
                  <span>✦</span>
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Action Buttons: Next & Shuffle */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={drawNextCard}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 active:scale-95 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-rose-500/25 border border-rose-300/40 transition-all flex items-center gap-1.5 group"
            >
              <span>Next Card</span>
              <span className="group-hover:translate-x-1 transition-transform">➔</span>
            </button>
            <button
              type="button"
              onClick={shuffleDeck}
              className="px-4 py-2.5 rounded-full bg-white/20 hover:bg-white/30 dark:bg-white/10 dark:hover:bg-white/15 border border-white/30 dark:border-white/20 text-white font-medium text-xs sm:text-sm active:scale-95 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <span className="hover:rotate-180 transition-transform duration-500">🔀</span>
              <span>Shuffle Deck</span>
            </button>
          </div>
        </div>

        {/* ── 3. 3-Second Virtual Hug with Photo Reveal ── */}
        <div className="w-full max-w-xl mb-10">
          {/* Permanently Mounted Off-Screen Audio & YouTube Player (Never display: none) */}
          {hugSong?.mp3Url && (
            <audio
              ref={hugAudioRef}
              src={hugSong.mp3Url}
              playsInline
              preload="auto"
              onCanPlay={() => {
                mp3ReadyRef.current = true;
                mp3FailedRef.current = false;
              }}
              onError={() => {
                mp3FailedRef.current = true;
                mp3ReadyRef.current = false;
              }}
              onEnded={() => setIsHugSongPlaying(false)}
            />
          )}

          {hugSong?.youtubeId && (
            <div
              className="fixed -left-[9999px] -top-[9999px] w-[200px] h-[200px] opacity-0 pointer-events-none overflow-hidden"
              aria-hidden="true"
            >
              <div ref={ytHostRef} />
            </div>
          )}

          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-200 dark:text-amber-300 font-bold flex items-center gap-1.5">
              <span>🤗</span>
              <span className="shimmer-text">Virtual Hug • Press & Hold for 3s</span>
            </span>
          </div>

          <AnimatePresence mode="wait">
            {!hugComplete ? (
              /* HOLD BUTTON STATE */
              <motion.div
                key="hug-prompt"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-6 sm:p-8 rounded-3xl bg-white/15 dark:bg-slate-900/60 backdrop-blur-md border border-white/20 dark:border-indigo-400/25 shadow-xl flex flex-col items-center justify-center relative overflow-hidden"
              >
                <div className="relative mb-5">
                  {/* Radiating Ripple Waves during Hold */}
                  {hugProgress > 0 && (
                    <>
                      <div className="hug-wave-ring" />
                      <div className="hug-wave-ring hug-wave-ring-delayed" />
                    </>
                  )}

                  {/* Circular Progress Ring */}
                  <svg className="w-32 h-32 -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="54"
                      fill="transparent"
                      stroke="rgba(255,255,255,0.18)"
                      strokeWidth="7"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="54"
                      fill="transparent"
                      stroke="#F43F5E"
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 54}
                      strokeDashoffset={2 * Math.PI * 54 * (1 - hugProgress / 100)}
                      className="transition-all duration-75"
                    />
                  </svg>

                  {/* Interactive Hold Button */}
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      startHug();
                    }}
                    onPointerUp={cancelHug}
                    onPointerCancel={cancelHug}
                    onTouchStart={startHug}
                    onTouchEnd={cancelHug}
                    onTouchCancel={cancelHug}
                    onContextMenu={(e) => e.preventDefault()}
                    style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
                    aria-label="Press and hold for 3 seconds to receive a virtual hug"
                    className={`absolute inset-0 w-full h-full rounded-full flex flex-col items-center justify-center touch-none select-none transition-transform duration-200 ${
                      hugProgress > 0 ? 'scale-110 shadow-lg shadow-rose-500/50' : 'hover:scale-105'
                    }`}
                  >
                    <span
                      className="text-4xl transition-transform duration-200"
                      style={{
                        transform: `scale(${1 + (hugProgress / 100) * 0.35})`,
                        filter: hugProgress > 0 ? 'drop-shadow(0 0 12px rgba(244,63,94,0.8))' : 'none',
                      }}
                    >
                      🫂
                    </span>
                    {hugProgress > 0 && (
                      <span className="text-xs font-mono font-bold text-amber-200 mt-0.5 animate-pulse">
                        {Math.round(hugProgress)}%
                      </span>
                    )}
                  </button>
                </div>

                <p className="font-display text-base sm:text-lg font-bold text-white mb-1 transition-colors">
                  {hugProgress > 80
                    ? 'Almost There, My Love! 🥰'
                    : hugProgress > 30
                    ? 'Holding You Warm & Close... 💕'
                    : 'Press & Hold for a Warm Virtual Hug 🤗'}
                </p>

                <p className="font-hand text-sm sm:text-base text-white/90 dark:text-warm-300/90 min-h-[24px]">
                  {hugProgress > 0 ? (
                    <span className="shimmer-text font-bold">
                      {hugProgress < 45
                        ? `Embracing your soul... ${Math.round(hugProgress)}% 💕`
                        : `Feeling our hearts beating together... ${Math.round(hugProgress)}% 💖`}
                    </span>
                  ) : (
                    'Hold down for 3 full seconds to unlock our hug'
                  )}
                </p>
              </motion.div>
            ) : (
              /* REVEALED CELEBRATORY HUG CARD */
              <motion.div
                key="hug-revealed"
                initial={{ opacity: 0, scale: 0.88, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.88, y: -20 }}
                transition={{ type: 'spring', damping: 20, stiffness: 240 }}
                className="p-6 sm:p-8 rounded-3xl bg-white/20 dark:bg-slate-900/90 backdrop-blur-xl border-2 border-amber-300/60 dark:border-indigo-400/50 shadow-[0_0_50px_rgba(244,63,94,0.4),0_0_30px_rgba(251,191,36,0.3)] text-center relative overflow-hidden text-white"
              >
                {/* Badge */}
                <div className="inline-block mb-3">
                  <span className="px-4 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-rose-500/25 text-white dark:bg-rose-500/35 dark:text-rose-200 border border-rose-300/50 shadow-sm flex items-center gap-1.5">
                    <span className="animate-bounce">🫂</span>
                    <span>Warmest Virtual Hug Delivered</span>
                  </span>
                </div>

                {/* 2. Interactive Revealed Hug Image - Tap to Pause & Play */}
                <div
                  onClick={toggleHugAudio}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleHugAudio();
                    }
                  }}
                  className="w-full mb-4 flex items-center justify-center relative group cursor-pointer select-none"
                  title={isHugSongPlaying ? "Tap photo to pause music" : "Tap photo to play music"}
                >
                  <img
                    src={DATA.timeCapsuleConfig?.hugImageUrl || '/images/virtual-hug.jpg'}
                    alt="Our Warm Virtual Hug"
                    className="w-full max-h-72 object-contain rounded-2xl border-2 border-rose-300/70 dark:border-indigo-400/40 shadow-2xl bg-black/10 dark:bg-black/30 group-hover:scale-[1.01] active:scale-[0.99] transition-transform duration-300"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />

                  {/* Minimal subtle corner icon badge */}
                  <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 dark:bg-slate-900/80 backdrop-blur-md border border-white/25 dark:border-rose-300/30 text-white text-[11px] font-mono flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-all shadow-md pointer-events-none">
                    <span>{isHugSongPlaying ? '⏸️' : '▶️'}</span>
                    <span className="text-[10px] text-white/90">
                      {isHugSongPlaying ? 'Tap to pause' : 'Tap to play'}
                    </span>
                  </div>
                </div>

                {/* Heartfelt Affirmation Underneath with Shimmer */}
                <h4 className="font-display text-xl sm:text-2xl font-bold shimmer-text mb-2 drop-shadow-sm">
                  Always In My Arms &amp; Heart, Saizzu 💖
                </h4>

                <p className="font-hand text-xl sm:text-2xl text-white/95 dark:text-rose-100 leading-relaxed mb-5 max-w-lg mx-auto">
                  "Whenever the distance feels far or life gets tiring, hold this hug tight. My heart is always right beside you, whispering that you are safe, cherished, and loved beyond measure."
                </p>

                {/* Replay Option */}
                <button
                  type="button"
                  onClick={() => {
                    hugCompleteRef.current = false;
                    isHoldingRef.current = false;
                    setHugComplete(false);
                    setHugProgress(0);
                    setIsHugSongPlaying(false);
                    if (hugAudioRef.current) {
                      try {
                        hugAudioRef.current.pause();
                        hugAudioRef.current.currentTime = startSec;
                        hugAudioRef.current.muted = true;
                      } catch {}
                    }
                    if (ytPlayerRef.current) {
                      try {
                        ytPlayerRef.current.pauseVideo?.();
                        ytPlayerRef.current.seekTo?.(startSec, true);
                      } catch {}
                    }
                  }}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 active:scale-95 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-rose-500/25 border border-rose-300/40 transition-all inline-flex items-center gap-2 group"
                >
                  <span className="group-hover:rotate-180 transition-transform duration-500">🔄</span>
                  <span>Hold Again</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── 4. Couple Dare & Deep Question Prompts ── */}
        {dares.length > 0 && (
          <div className="w-full max-w-xl">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-mono uppercase tracking-wider text-amber-200 dark:text-amber-300 font-bold flex items-center gap-1.5">
                <span>🎲</span>
                <span>Couple Dare / Deep Question</span>
              </span>
            </div>

            <div className="p-5 rounded-3xl bg-white/15 dark:bg-slate-900/60 backdrop-blur-md border border-white/20 dark:border-indigo-400/25 mb-3 text-center min-h-[110px] flex flex-col items-center justify-center shadow-lg">
              <AnimatePresence mode="wait">
                {dareRevealed && currentDare ? (
                  <motion.div
                    key={`dare-${dareIndex}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider mb-2 font-bold ${
                        currentDare.type === 'dare'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                          : 'bg-purple-500/20 text-purple-300 border border-purple-400/30'
                      }`}
                    >
                      {currentDare.type === 'dare' ? '🔥 Dare' : '💭 Question'}
                    </span>
                    <p className="font-hand text-lg sm:text-xl text-white leading-relaxed">
                      {currentDare.prompt}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="dare-hidden"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <span className="text-3xl block mb-1">🎲</span>
                    <p className="font-hand text-base text-white/70">
                      Tap below to reveal a spontaneous dare or question...
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-center gap-2">
              {!dareRevealed ? (
                <button
                  type="button"
                  onClick={() => setDareRevealed(true)}
                  className="text-xs px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-purple-600 text-white font-semibold shadow-md hover:brightness-110 active:scale-95 transition-all"
                >
                  Reveal Dare / Question ✨
                </button>
              ) : (
                <button
                  type="button"
                  onClick={nextDare}
                  className="text-xs px-4 py-2 rounded-full bg-white/20 hover:bg-white/30 border border-white/25 text-white font-medium active:scale-95 transition-all"
                >
                  Next Prompt ➔
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
