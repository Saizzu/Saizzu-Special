import React, { useState, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { motion, useScroll, useSpring } from 'framer-motion';

import BackgroundEffects from './components/BackgroundEffects';
import HeroSection from './components/HeroSection';
import ScratchCard from './components/ScratchCard';
import LoveEnvelope from './components/LoveEnvelope';
import OpenWhenCapsules from './components/OpenWhenCapsules';
import RelationshipTimer from './components/RelationshipTimer';
import ChatStats from './components/ChatStats';
import MemoryTrivia from './components/MemoryTrivia';
import FlowerBurst from './components/FlowerBurst';
import RoseGarden from './components/RoseGarden';
import ReasonsList from './components/ReasonsList';
import SpinWheel from './components/SpinWheel';
import WishOrderBox from './components/WishOrderBox';
import CompatibilityMeter from './components/CompatibilityMeter';
import MusicPlayer from './components/MusicPlayer';
import PhotoCarousel from './components/PhotoCarousel';
import MoonPhase from './components/MoonPhase';
import TimeCapsule from './components/TimeCapsule';
import DistanceBridge from './components/DistanceBridge';
import ShayariSlotMachine from './components/ShayariSlotMachine';
import CatchHeartGame from './components/CatchHeartGame';
import EasterEggHunt, { EasterEggTracker } from './components/EasterEggHunt';
import ParticleRoseSurprise from './components/ParticleRoseSurprise';
import ClosingNote from './components/ClosingNote';
import PasswordGate from './components/PasswordGate';
import SkyDoodleCanvas from './components/SkyDoodleCanvas';
import AngryBirdSlider from './components/AngryBirdSlider';
import SameMoonTonight from './components/SameMoonTonight';
import FullMoonBanner from './components/FullMoonBanner';
import DATA from './data';

export default function App() {
  const [unlocked, setUnlocked] = useState(() => {
    return localStorage.getItem('saizzu_auth_unlocked') === 'true';
  });

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('saizzu_dark_mode') === 'true';
  });

  const [showScrollTop, setShowScrollTop] = useState(false);
  const lenisRef = useRef(null);

  // ── Super Smooth Scrolling with Lenis ─────────────────────────
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    const onScroll = ({ scroll }) => {
      setShowScrollTop(scroll > 400);
    };
    lenis.on('scroll', onScroll);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.3 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // ── Smooth Scroll-Driven Progress Bar ───────────────────────────
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('saizzu_dark_mode', String(next));
      return next;
    });
  };

  const handleLock = () => {
    localStorage.removeItem('saizzu_auth_unlocked');
    setUnlocked(false);
  };

  if (!unlocked) {
    return <PasswordGate onUnlock={() => setUnlocked(true)} />;
  }

  return (
    <div
      className={`relative min-h-screen selection:bg-rose-500 selection:text-white overflow-x-hidden w-full transition-colors duration-700 ease-in-out ${
        darkMode ? 'dark text-rose-100' : 'text-white'
      }`}
    >
      {/* Luminous Romantic Scroll Progress Bar */}
      <motion.div
        style={{ scaleX, transformOrigin: '0%' }}
        className="fixed top-0 left-0 right-0 h-[3.5px] bg-gradient-to-r from-rose-500 via-amber-300 to-purple-500 z-50 pointer-events-none shadow-sm shadow-rose-500/40"
      />

      {/* Background layer for Starry Midnight */}
      <div
        className={`fixed inset-0 pointer-events-none transition-opacity duration-700 ease-in-out bg-gradient-to-b from-[#060918] via-[#0c1433] to-[#111936] ${
          darkMode ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ zIndex: 0 }}
      />

      {/* Background layer for Vibrant Romantic Rose */}
      <div
        className={`fixed inset-0 pointer-events-none transition-opacity duration-700 ease-in-out ${
          darkMode ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          zIndex: 0,
          background: '#e3326d',
          backgroundImage:
            'linear-gradient(90deg, rgba(227, 50, 109, 1) 0%, rgba(144, 96, 219, 1) 50%, rgba(207, 66, 80, 1) 100%)',
        }}
      />

      {/* Ambient background particles & starry midnight effects */}
      <BackgroundEffects darkMode={darkMode} />

      {/* Global Easter Egg Secret Hunt (5 Subtle Hidden Stars) */}
      <EasterEggHunt />

      <div className="relative z-10">

      {/* Floating Header Pill */}
      <header className="fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 z-40 max-w-[94vw] w-auto">
        <div className="px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-full bg-stone-950/80 backdrop-blur-md border border-rose-400/30 shadow-xl flex items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm text-warm-100 whitespace-nowrap">
          <span className="text-rose-400">♥</span>
          <span className="font-display font-medium">
            For {DATA.partnerName} ({DATA.nicknames[0]})
          </span>
          <span className="text-rose-400/50">•</span>
          <span className="font-hand text-amber-300 text-sm">
            From {DATA.gifterName}
          </span>
          <span className="text-rose-400/30">|</span>

          {/* Starry Midnight Theme Toggle (☀️ / 🌙) */}
          <button
            type="button"
            onClick={toggleDarkMode}
            title={darkMode ? 'Switch to Pastel Rose Mode' : 'Switch to Starry Midnight Mode'}
            className="text-xs hover:scale-110 active:scale-95 transition-transform px-1 py-0.5 rounded text-amber-300"
            aria-label="Toggle theme"
          >
            <span>{darkMode ? '☀️' : '🌙'}</span>
          </button>

          {/* Lock Page Button */}
          <button
            type="button"
            onClick={handleLock}
            title="Lock Page"
            className="text-[11px] text-warm-300/60 hover:text-rose-400 transition-colors flex items-center gap-1"
            aria-label="Lock page"
          >
            <span>🔒</span>
          </button>
        </div>
      </header>

      {/* Full Moon Night Alert */}
      <FullMoonBanner />

      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Interactive Scratch to Reveal Memory */}
      <ScratchCard />

      {/* 3. Interactive Wax-Sealed Love Envelope & Urdu Letter */}
      <LoveEnvelope />

      {/* 4. "Open When..." Mood Capsules (Directly after LoveEnvelope) */}
      <OpenWhenCapsules />

      {/* 5. Live Relationship Timer */}
      <RelationshipTimer />

      {/* 5B. Two-City Live Distance & Weather Bridge */}
      <DistanceBridge />

      {/* 5C. Same Moon Tonight Live Sky Card */}
      <SameMoonTonight />

      {/* 6. Our Story in Numbers (Spotify Wrapped Chat Stats) */}
      <ChatStats />

      {/* 7. Memory & Relationship Trivia (Directly after ChatStats) */}
      <MemoryTrivia />

      {/* 8. Spontaneous Flowers / Love Burst Button */}
      <FlowerBurst />

      {/* 8B. Interactive Blooming Rose Garden (A Garden That Never Fades) */}
      <RoseGarden />

      {/* 8B-2. Draw in the Sky Together Doodle Canvas */}
      <SkyDoodleCanvas />

      {/* 8C. Compliment & Shayari Slot Machine */}
      <ShayariSlotMachine />

      {/* 9. Reasons I Love You */}
      <ReasonsList />

      {/* 10. Spin the Wheel (Gift & Date Roulette) */}
      <SpinWheel />

      {/* 11. Wish Order Menu (Directly after SpinWheel) */}
      <WishOrderBox />

      {/* 11B. Catch My Heart 30-Second Mini Arcade Game */}
      <CatchHeartGame />

      {/* 11C. Angry Bird Mood Meter & Emergency Bribe */}
      <AngryBirdSlider />

      {/* 12. Love Compatibility Meter */}
      <CompatibilityMeter />

      {/* 13. Our Soundtrack (Retro Vinyl Music Player) */}
      <MusicPlayer />

      {/* 14. Memory Polaroid Carousel */}
      <PhotoCarousel />

      {/* 15. Celestial Moon Phase */}
      <MoonPhase />

      {/* 16. Our Secret Time Capsule (Directly after MoonPhase, before ClosingNote) */}
      <TimeCapsule />

      
      

      {/* Secret Constellation Hunt Tracker Badge */}
      <EasterEggTracker />

      {/* 16B. Interactive 3D Particle Rose Surprise */}
      <ParticleRoseSurprise />

      {/* 17. Closing Note & Signature */}
      <ClosingNote />

      {/* Floating Back to Top Button */}
      {showScrollTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 15 }}
          onClick={scrollToTop}
          title="Back to Top"
          className="fixed bottom-6 right-6 z-40 p-3 sm:p-3.5 rounded-full bg-rose-600/90 hover:bg-rose-500 text-white shadow-xl shadow-rose-950/30 border border-white/30 backdrop-blur-md active:scale-95 transition-all flex items-center justify-center group"
          aria-label="Scroll back to top"
        >
          <span className="text-sm sm:text-base group-hover:-translate-y-0.5 transition-transform">
            ▲
          </span>
        </motion.button>
      )}
      </div>
    </div>
  );
}
