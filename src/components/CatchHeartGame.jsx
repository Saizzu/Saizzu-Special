import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import DATA from '../data.js';

const FALLING_ITEMS = [
  { emoji: '💖', type: 'good', points: 15, name: 'True Love' },
  { emoji: '🌹', type: 'good', points: 10, name: 'Red Rose' },
  { emoji: '🍮', type: 'good', points: 20, name: 'Brown Gulab Jamun' },
  { emoji: '🍦', type: 'good', points: 15, name: 'Sweet Ice Cream' },
  { emoji: '🍫', type: 'good', points: 10, name: 'Dark Chocolate' },
  { emoji: '😤', type: 'hazard', points: -10, name: 'Angry Bird Mood' },
  { emoji: '🪫', type: 'hazard', points: -10, name: 'Low Battery Mood' },
];

export default function CatchHeartGame() {
  const [gameState, setGameState] = useState('idle'); // 'idle' | 'playing' | 'ended'
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('saizzu_catch_highscore') || '0', 10);
  });
  const [basketX, setBasketX] = useState(50); // percentage 0 - 100
  const [items, setItems] = useState([]);
  const [shake, setShake] = useState(false);

  const arenaRef = useRef(null);
  const gameLoopRef = useRef(null);
  const spawnTimerRef = useRef(null);
  const countdownTimerRef = useRef(null);
  const isDraggingRef = useRef(false);

  // Update high score in localStorage
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('saizzu_catch_highscore', String(score));
    }
  }, [score, highScore]);

  // Start game
  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setItems([]);
    setBasketX(50);
    setGameState('playing');
  };

  // Move basket horizontally (0 - 100%)
  const moveBasketToClientX = useCallback((clientX) => {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    const pct = Math.max(8, Math.min(92, (relativeX / rect.width) * 100));
    setBasketX(pct);
  }, []);

  const handlePointerDown = (e) => {
    if (gameState !== 'playing') return;
    isDraggingRef.current = true;
    moveBasketToClientX(e.clientX || (e.touches && e.touches[0].clientX));
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current || gameState !== 'playing') return;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    if (clientX !== undefined) {
      moveBasketToClientX(clientX);
    }
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  // Key navigation for desktop accessibility
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setBasketX((prev) => Math.max(8, prev - 7));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setBasketX((prev) => Math.min(92, prev + 7));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  // Main game timer and spawner
  useEffect(() => {
    if (gameState !== 'playing') return;

    // 1-second countdown
    countdownTimerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdownTimerRef.current);
          setGameState('ended');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Item spawner
    spawnTimerRef.current = setInterval(() => {
      const randomItem = FALLING_ITEMS[Math.floor(Math.random() * FALLING_ITEMS.length)];
      const newItem = {
        id: Math.random().toString(36).substr(2, 9),
        x: Math.floor(Math.random() * 80) + 10, // 10% to 90%
        y: 0,
        speed: 1.6 + Math.random() * 1.6, // fall speed
        ...randomItem,
      };
      setItems((prev) => [...prev, newItem]);
    }, 450);

    return () => {
      clearInterval(countdownTimerRef.current);
      clearInterval(spawnTimerRef.current);
    };
  }, [gameState]);

  // Falling physics & collision detection
  useEffect(() => {
    if (gameState !== 'playing') return;

    gameLoopRef.current = requestAnimationFrame(function updatePhysics() {
      setItems((prevItems) => {
        const nextItems = [];
        let scoreDelta = 0;
        let triggeredShake = false;

        for (const item of prevItems) {
          const nextY = item.y + item.speed;

          // Check collision with basket (bottom region 80% - 94%)
          if (nextY >= 82 && nextY <= 94 && Math.abs(item.x - basketX) < 14) {
            scoreDelta += item.points;
            if (item.type === 'hazard') {
              triggeredShake = true;
            }
            continue; // Caught, don't keep in list
          }

          // Out of screen
          if (nextY > 102) {
            continue;
          }

          nextItems.push({ ...item, y: nextY });
        }

        if (scoreDelta !== 0) {
          setScore((s) => Math.max(0, s + scoreDelta));
        }

        if (triggeredShake) {
          setShake(true);
          setTimeout(() => setShake(false), 300);
        }

        return nextItems;
      });

      if (gameState === 'playing') {
        gameLoopRef.current = requestAnimationFrame(updatePhysics);
      }
    });

    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [gameState, basketX]);

  // Confetti on game end if score is good
  useEffect(() => {
    if (gameState === 'ended') {
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#F43F5E', '#FDA4AF', '#FCD34D', '#A78BFA'],
      });
    }
  }, [gameState]);

  const claimScoreOnWhatsApp = () => {
    const text = `Hey Mudassir! ❤️ I played "Catch My Heart" on our love page and scored *${score} points*! (High Score: ${highScore} pts) 🏆 Claiming my victory treat right now! 🍮🍫✨`;
    window.open(`https://api.whatsapp.com/send?phone=${DATA.whatsappNumber}&text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="section-dark py-14 sm:py-20 px-3 sm:px-6 relative overflow-hidden text-center">
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-2xl mx-auto relative z-10 flex flex-col items-center">
        {/* Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-block mb-2 sm:mb-3"
        >
          <span className="pill-badge pill-badge-dark text-xs">
            <span>🎮</span> MINI ARCADE CHALLENGE
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="font-display text-2xl sm:text-4xl font-bold text-white dark:text-gradient-gold mb-2 drop-shadow-sm"
        >
          Catch My Heart! 💖
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
          className="font-hand text-base sm:text-lg text-white/90 dark:text-warm-200 mb-6 max-w-md"
        >
          Catch all my hearts, gulab jamuns &amp; roses in 30 seconds! Dodge the angry clouds! 😤
        </motion.p>

        {/* Dashboard Bar */}
        <div className="w-full max-w-lg mb-3 px-4 py-2.5 rounded-2xl bg-white/15 dark:bg-slate-900/80 backdrop-blur-md border border-white/20 dark:border-rose-400/25 flex items-center justify-between text-xs sm:text-sm font-mono text-white shadow-lg">
          <div className="flex items-center gap-1.5">
            <span className="text-amber-300">⏱️ Time:</span>
            <span className={`font-bold ${timeLeft <= 5 ? 'text-red-400 animate-pulse text-base' : 'text-white'}`}>
              {timeLeft}s
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-rose-300">🏆 Score:</span>
            <span className="font-bold text-base text-amber-300">{score}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-purple-300">👑 Best:</span>
            <span className="font-bold text-white">{highScore}</span>
          </div>
        </div>

        {/* Game Arena */}
        <div
          ref={arenaRef}
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
          className={`w-full max-w-lg h-80 sm:h-96 rounded-3xl bg-slate-950/70 backdrop-blur-xl border-2 border-rose-400/40 shadow-2xl relative overflow-hidden select-none touch-none cursor-crosshair transition-transform ${
            shake ? 'translate-x-1 -translate-y-1' : ''
          }`}
        >
          {/* Subtle Grid / Star background inside arena */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(244,63,94,0.15),_transparent_70%)] pointer-events-none" />

          {/* Falling Items */}
          {gameState === 'playing' &&
            items.map((item) => (
              <div
                key={item.id}
                className="absolute text-2xl sm:text-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-transform filter drop-shadow-md"
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                }}
              >
                {item.emoji}
              </div>
            ))}

          {/* Basket / Glowing Catch Plate */}
          <div
            className="absolute bottom-3 -translate-x-1/2 transition-all duration-75 pointer-events-none flex flex-col items-center"
            style={{ left: `${basketX}%` }}
          >
            <div className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white font-mono text-xs font-bold shadow-lg shadow-rose-500/50 border border-white/40 flex items-center gap-1">
              <span>🧺</span>
              <span className="text-[10px]">Saizzu</span>
            </div>
            <div className="w-12 h-1 bg-amber-300 rounded-full blur-[2px] mt-0.5 animate-pulse" />
          </div>

          {/* IDLE OVERLAY */}
          {gameState === 'idle' && (
            <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
              <span className="text-5xl mb-3 animate-bounce">💖</span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-2">
                Ready to Catch My Love?
              </h3>
              <p className="font-hand text-sm sm:text-base text-rose-100/90 mb-5 max-w-xs">
                Drag your basket or use Left/Right controls to catch as many sweet treats as you can in 30 seconds!
              </p>
              <button
                type="button"
                onClick={startGame}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-400 hover:to-pink-400 text-white font-semibold text-sm shadow-xl shadow-rose-500/30 active:scale-95 transition-all flex items-center gap-2"
              >
                <span>Start 30s Challenge 🚀</span>
              </button>
            </div>
          )}

          {/* GAME OVER CARD */}
          {gameState === 'ended' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20"
            >
              <span className="text-4xl sm:text-5xl mb-2">
                {score >= 120 ? '👑' : score >= 70 ? '💖' : '🥰'}
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-1">
                {score >= 120
                  ? 'Master Heart Catcher! 👑'
                  : score >= 70
                  ? 'Babu Score Champion! 💖'
                  : 'Sweet Effort, My Love! 🥰'}
              </h3>
              <p className="font-mono text-sm text-amber-300 mb-1">
                Final Score: <span className="font-bold text-lg">{score} pts</span>
              </p>
              <p className="font-hand text-sm text-rose-200/90 mb-5">
                {score > highScore - score && score === highScore
                  ? '🎉 New All-Time High Score Unlocked!'
                  : `High Score: ${highScore} pts`}
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full max-w-xs">
                <button
                  type="button"
                  onClick={startGame}
                  className="w-full py-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-semibold border border-white/30 transition-all flex items-center justify-center gap-1.5"
                >
                  <span>🔄 Play Again</span>
                </button>
                <button
                  type="button"
                  onClick={claimScoreOnWhatsApp}
                  className="w-full py-2.5 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white text-xs font-semibold shadow-lg shadow-rose-500/30 transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Claim on WhatsApp 💌</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Mobile Left / Right Assist Buttons */}
        <div className="flex items-center justify-center gap-4 mt-3 sm:hidden">
          <button
            type="button"
            onClick={() => setBasketX((prev) => Math.max(8, prev - 15))}
            className="px-6 py-2 rounded-2xl bg-white/20 active:bg-white/40 text-white font-mono font-bold text-sm border border-white/30"
          >
            ◀ Left
          </button>
          <button
            type="button"
            onClick={() => setBasketX((prev) => Math.min(92, prev + 15))}
            className="px-6 py-2 rounded-2xl bg-white/20 active:bg-white/40 text-white font-mono font-bold text-sm border border-white/30"
          >
            Right ▶
          </button>
        </div>
      </div>
    </section>
  );
}
