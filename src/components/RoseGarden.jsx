import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

const ROSE_COLORS = [
  { outer: '#E11D48', mid: '#BE123C', inner: '#881337', glow: 'rgba(225, 29, 72, 0.6)' }, // Crimson
  { outer: '#F43F5E', mid: '#E11D48', inner: '#9F1239', glow: 'rgba(244, 63, 94, 0.6)' }, // Deep Pink
  { outer: '#FB7185', mid: '#F43F5E', inner: '#BE123C', glow: 'rgba(251, 113, 133, 0.5)' }, // Soft Blush
  { outer: '#FDA4AF', mid: '#FB7185', inner: '#E11D48', glow: 'rgba(253, 164, 175, 0.5)' }, // Gentle Rose
];

export default function RoseGarden() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [isInView, setIsInView] = useState(false);
  const [plantedCount, setPlantedCount] = useState(0);

  // Stems and fireflies state
  const plantsRef = useRef([]);
  const firefliesRef = useRef([]);
  const animFrameRef = useRef(null);
  const startTimeRef = useRef(0);

  // Initialize garden stems
  const initGarden = useCallback((width, height) => {
    const count = 26;
    const stems = [];

    for (let i = 0; i < count; i++) {
      const x = (width / (count + 1)) * (i + 1) + (Math.random() - 0.5) * (width / count) * 0.7;
      const targetHeight = height * (0.38 + Math.random() * 0.42);
      const colorScheme = ROSE_COLORS[Math.floor(Math.random() * ROSE_COLORS.length)];
      const delay = Math.random() * 1.8; // seconds
      const swaySpeed = 0.8 + Math.random() * 0.8;
      const swayAmount = 6 + Math.random() * 10;
      const flowerRadius = 14 + Math.random() * 8;

      stems.push({
        id: `stem-${i}`,
        baseX: x,
        baseY: height + 10,
        targetHeight,
        currentHeight: 0,
        swaySpeed,
        swayAmount,
        swayOffset: Math.random() * Math.PI * 2,
        color: colorScheme,
        delay,
        flowerRadius,
        bloomProgress: 0, // 0 to 1
        leaves: [
          { side: -1, pos: 0.35 + Math.random() * 0.15, size: 7 + Math.random() * 4 },
          { side: 1, pos: 0.6 + Math.random() * 0.15, size: 7 + Math.random() * 4 }
        ]
      });
    }

    plantsRef.current = stems;

    // Fireflies
    const flies = [];
    for (let i = 0; i < 35; i++) {
      flies.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -0.3 - Math.random() * 0.5,
        color: Math.random() > 0.4 ? 'rgba(253, 230, 138, 0.75)' : 'rgba(251, 113, 133, 0.75)',
        alpha: Math.random(),
        pulseSpeed: 1 + Math.random() * 2
      });
    }
    firefliesRef.current = flies;
    startTimeRef.current = performance.now();
  }, []);

  // Plant a new rose on click/tap
  const plantRoseAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const targetHeight = canvas.height - y;
    if (targetHeight < 40) return;

    const colorScheme = ROSE_COLORS[Math.floor(Math.random() * ROSE_COLORS.length)];
    const newRose = {
      id: `custom-${Date.now()}-${Math.random()}`,
      baseX: x,
      baseY: canvas.height + 10,
      targetHeight: targetHeight,
      currentHeight: 0,
      swaySpeed: 1.2,
      swayAmount: 8,
      swayOffset: Math.random() * Math.PI * 2,
      color: colorScheme,
      delay: 0,
      flowerRadius: 18,
      bloomProgress: 0,
      leaves: [
        { side: -1, pos: 0.4, size: 9 },
        { side: 1, pos: 0.65, size: 9 }
      ]
    };

    plantsRef.current.push(newRose);
    setPlantedCount((p) => p + 1);

    confetti({
      particleCount: 25,
      spread: 45,
      origin: { x: clientX / window.innerWidth, y: clientY / window.innerHeight },
      colors: ['#F43F5E', '#FDA4AF', '#FCD34D', '#10B981'],
    });
  };

  const handleCanvasClick = (e) => {
    plantRoseAt(e.clientX, e.clientY);
  };

  // Intersection observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      { threshold: 0.25 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      initGarden(rect.width, rect.height);
    };

    resize();
    window.addEventListener('resize', resize);

    function render(timestamp) {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const elapsed = (timestamp - startTimeRef.current) / 1000;

      ctx.clearRect(0, 0, width, height);

      // Render Fireflies
      for (const fly of firefliesRef.current) {
        fly.x += fly.vx;
        fly.y += fly.vy;
        if (fly.y < -10) fly.y = height + 10;
        if (fly.x < -10) fly.x = width + 10;
        if (fly.x > width + 10) fly.x = -10;

        const pulse = 0.3 + 0.7 * Math.abs(Math.sin(elapsed * fly.pulseSpeed));
        ctx.save();
        ctx.beginPath();
        ctx.arc(fly.x, fly.y, fly.r, 0, Math.PI * 2);
        ctx.fillStyle = fly.color;
        ctx.shadowColor = fly.color;
        ctx.shadowBlur = 8;
        ctx.globalAlpha = pulse;
        ctx.fill();
        ctx.restore();
      }

      // Render Roses & Stems
      for (const stem of plantsRef.current) {
        if (isInView && elapsed > stem.delay) {
          // Smooth upward growth
          const growthSpeed = (stem.targetHeight / 1.8) * 0.016;
          if (stem.currentHeight < stem.targetHeight) {
            stem.currentHeight = Math.min(stem.targetHeight, stem.currentHeight + growthSpeed);
          } else if (stem.bloomProgress < 1) {
            stem.bloomProgress = Math.min(1, stem.bloomProgress + 0.035);
          }
        }

        if (stem.currentHeight <= 2) continue;

        const sway = Math.sin(elapsed * stem.swaySpeed + stem.swayOffset) * stem.swayAmount * (stem.currentHeight / stem.targetHeight);
        const tipX = stem.baseX + sway;
        const tipY = stem.baseY - stem.currentHeight;

        // Draw curved slender stem
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(stem.baseX, stem.baseY);
        const midX = stem.baseX + sway * 0.45;
        const midY = stem.baseY - stem.currentHeight * 0.55;
        ctx.quadraticCurveTo(midX, midY, tipX, tipY);
        ctx.strokeStyle = '#059669'; // Emerald green
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Draw small leaves along stem
        for (const leaf of stem.leaves) {
          if (stem.currentHeight > stem.targetHeight * leaf.pos) {
            const leafBaseY = stem.baseY - stem.currentHeight * leaf.pos;
            const leafBaseX = stem.baseX + sway * leaf.pos;
            const leafDir = leaf.side;

            ctx.beginPath();
            ctx.ellipse(
              leafBaseX + leafDir * (leaf.size * 0.7),
              leafBaseY - 2,
              leaf.size,
              leaf.size * 0.45,
              (leafDir * Math.PI) / 6,
              0,
              Math.PI * 2
            );
            ctx.fillStyle = '#10B981';
            ctx.fill();
          }
        }

        // Draw blooming rose head at tip
        if (stem.bloomProgress > 0) {
          const r = stem.flowerRadius * stem.bloomProgress;

          // Glow halo
          ctx.save();
          const glowGrad = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, r * 2.2);
          glowGrad.addColorStop(0, stem.color.glow);
          glowGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = glowGrad;
          ctx.beginPath();
          ctx.arc(tipX, tipY, r * 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Outer petals
          ctx.save();
          ctx.translate(tipX, tipY);
          const petalCount = 7;
          for (let p = 0; p < petalCount; p++) {
            const angle = (p / petalCount) * Math.PI * 2 + sway * 0.05;
            const px = Math.cos(angle) * (r * 0.55);
            const py = Math.sin(angle) * (r * 0.55);
            ctx.beginPath();
            ctx.arc(px, py, r * 0.52, 0, Math.PI * 2);
            ctx.fillStyle = stem.color.outer;
            ctx.fill();
          }

          // Inner petals
          for (let p = 0; p < 5; p++) {
            const angle = (p / 5) * Math.PI * 2 + Math.PI / 5;
            const px = Math.cos(angle) * (r * 0.32);
            const py = Math.sin(angle) * (r * 0.32);
            ctx.beginPath();
            ctx.arc(px, py, r * 0.38, 0, Math.PI * 2);
            ctx.fillStyle = stem.color.mid;
            ctx.fill();
          }

          // Rose bud core
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
          ctx.fillStyle = stem.color.inner;
          ctx.fill();

          // Golden sparkle center
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
          ctx.fillStyle = '#FDE68A';
          ctx.fill();

          ctx.restore();
        }

        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(render);
    }

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isInView, initGarden]);

  const handleRebloom = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    initGarden(rect.width, rect.height);
    setPlantedCount(0);
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#F43F5E', '#FDA4AF', '#FCD34D', '#10B981'],
    });
  };

  return (
    <section ref={containerRef} className="section-dark py-14 sm:py-20 px-3 sm:px-6 relative overflow-hidden text-center">
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[600px] h-[340px] sm:h-[600px] bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10 flex flex-col items-center">
        {/* Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-block mb-2 sm:mb-3"
        >
          <span className="pill-badge pill-badge-dark text-xs">
            <span>🌹</span> A GARDEN THAT NEVER FADES
          </span>
        </motion.div>

        {/* Main Poetic Dedication Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="font-display text-2xl sm:text-4xl md:text-5xl font-bold text-white dark:text-gradient-gold mb-2 drop-shadow-sm"
        >
          So I built an entire rose garden for you...
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
          className="font-hand text-base sm:text-xl text-rose-200 mb-6 max-w-xl"
        >
          "Because real flowers wilt, Saizzu, but every rose here blooms only for you—today, tomorrow, and forever. ❤️"
        </motion.p>

        {/* Velvety Midnight Garden Stage */}
        <div className="w-full h-[400px] sm:h-[460px] rounded-3xl bg-gradient-to-b from-[#070913] via-[#0d1124] to-[#05070e] border border-rose-400/30 shadow-2xl overflow-hidden relative cursor-pointer select-none group">
          {/* Canvas for Growing and Swaying Roses */}
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="w-full h-full block"
          />

          {/* Interactive Tap Hint Pill */}
          <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-rose-300/30 text-rose-200 text-xs font-mono pointer-events-none flex items-center gap-1.5 shadow-md">
            <span className="animate-pulse">✨</span>
            <span>Tap anywhere to plant a rose {plantedCount > 0 && `(${plantedCount} planted)`}</span>
          </div>

          {/* Re-Bloom Garden Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleRebloom();
            }}
            className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-semibold backdrop-blur-md border border-white/20 active:scale-95 transition-all flex items-center gap-1.5 shadow-lg shadow-rose-950/40"
          >
            <span>🔄</span>
            <span>Re-Bloom Garden 🌹</span>
          </button>

          {/* Bottom Soft Shadow Gradient */}
          <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
        </div>
      </div>
    </section>
  );
}
