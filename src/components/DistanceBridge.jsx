import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DATA from '../data.js';

// Haversine formula to compute distance in km
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// Map WMO weather code from Open-Meteo
function getWeatherDesc(code) {
  if (code === 0) return { label: 'Clear Sky', icon: '☀️' };
  if (code >= 1 && code <= 3) return { label: 'Partly Cloudy', icon: '⛅' };
  if (code >= 45 && code <= 48) return { label: 'Misty / Foggy', icon: '🌫️' };
  if (code >= 51 && code <= 67) return { label: 'Gentle Rain', icon: '🌧️' };
  if (code >= 71 && code <= 77) return { label: 'Cool Breeze', icon: '❄️' };
  if (code >= 80 && code <= 82) return { label: 'Passing Showers', icon: '🌦️' };
  if (code >= 95) return { label: 'Thunderstorms', icon: '⛈️' };
  return { label: 'Pleasant & Calm', icon: '✨' };
}

export default function DistanceBridge() {
  const config = DATA.distanceBridge || {
    mudassirCity: { name: 'Bengaluru', lat: 12.9552187, lon: 77.5832303 },
    saizzuCity: { name: 'Ranchi', lat: 23.363419, lon: 85.323635 },
    sweetCaption: 'Miles apart on the map, zero millimeters apart in my heart ❤️',
  };

  const distanceKm = calculateDistance(
    config.mudassirCity.lat,
    config.mudassirCity.lon,
    config.saizzuCity.lat,
    config.saizzuCity.lon
  );

  const [bengaluruWeather, setBengaluruWeather] = useState({ temp: 24, code: 1, label: 'Partly Cloudy', icon: '⛅' });
  const [ranchiWeather, setRanchiWeather] = useState({ temp: 22, code: 0, label: 'Clear Sky', icon: '☀️' });
  const [currentTime, setCurrentTime] = useState(new Date());

  // Clock ticking
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch live weather from Open-Meteo API
  useEffect(() => {
    let isMounted = true;

    async function fetchWeather() {
      try {
        // Bengaluru
        const bRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${config.mudassirCity.lat}&longitude=${config.mudassirCity.lon}&current_weather=true`
        );
        if (bRes.ok) {
          const bData = await bRes.json();
          if (bData.current_weather && isMounted) {
            const w = getWeatherDesc(bData.current_weather.weathercode);
            setBengaluruWeather({
              temp: Math.round(bData.current_weather.temperature),
              code: bData.current_weather.weathercode,
              label: w.label,
              icon: w.icon,
            });
          }
        }

        // Ranchi
        const rRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${config.saizzuCity.lat}&longitude=${config.saizzuCity.lon}&current_weather=true`
        );
        if (rRes.ok) {
          const rData = await rRes.json();
          if (rData.current_weather && isMounted) {
            const w = getWeatherDesc(rData.current_weather.weathercode);
            setRanchiWeather({
              temp: Math.round(rData.current_weather.temperature),
              code: rData.current_weather.weathercode,
              label: w.label,
              icon: w.icon,
            });
          }
        }
      } catch (err) {
        // Fallback silently kept
      }
    }

    fetchWeather();
    return () => {
      isMounted = false;
    };
  }, [config.mudassirCity.lat, config.mudassirCity.lon, config.saizzuCity.lat, config.saizzuCity.lon]);

  const formattedTime = currentTime.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  return (
    <section className="section-dark py-14 sm:py-20 px-3 sm:px-6 relative overflow-hidden text-center">
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[540px] h-[340px] sm:h-[540px] bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl mx-auto relative z-10 flex flex-col items-center">
        {/* Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-block mb-2 sm:mb-3"
        >
          <span className="pill-badge pill-badge-dark text-xs">
            <span>🌉</span> TWO HEARTS • ONE SKY
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="font-display text-2xl sm:text-4xl font-bold text-white dark:text-gradient-gold mb-2 drop-shadow-sm"
        >
          Our Distance Bridge
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
          className="font-hand text-base sm:text-lg text-white/90 dark:text-warm-200 mb-8 max-w-lg"
        >
          Under the exact same stars, counting down every single kilometer until we're together
        </motion.p>

        {/* Two City Cards + Animated Bridge */}
        <div className="w-full grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
          {/* Card 1: Bengaluru (Mudassir) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-4 p-5 sm:p-6 rounded-3xl bg-white/15 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-rose-400/25 shadow-xl text-left relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-400/30 font-bold">
                MUDASSIR'S CITY
              </span>
              <span className="text-2xl">{bengaluruWeather.icon}</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-1">
              {config.mudassirCity.name}
            </h3>
            <p className="font-mono text-xs text-amber-200 mb-3">Karnataka, India</p>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <div>
                <span className="text-2xl sm:text-3xl font-mono font-bold text-white">
                  {bengaluruWeather.temp}°C
                </span>
                <span className="block text-[11px] font-hand text-white/80">
                  {bengaluruWeather.label}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-white/90 font-bold block">{formattedTime}</span>
                <span className="text-[10px] font-mono text-white/60">IST (Local Time)</span>
              </div>
            </div>
          </motion.div>

          {/* Middle: Heart-Pulse Distance Bridge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="md:col-span-3 flex flex-col items-center justify-center p-3 text-center"
          >
            {/* Animated Pulsing Heart Line */}
            <div className="w-full flex items-center justify-center gap-1 mb-2">
              <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-rose-400 to-amber-300" />
              <motion.div
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="w-10 h-10 rounded-full bg-gradient-to-tr from-rose-500 to-amber-400 flex items-center justify-center text-lg shadow-lg shadow-rose-500/40 border border-white/50"
              >
                ❤️
              </motion.div>
              <div className="h-[2px] flex-1 bg-gradient-to-r from-amber-300 via-rose-400 to-transparent" />
            </div>

            <span className="font-mono text-xl sm:text-2xl font-bold text-amber-300 tracking-tight">
              ~{distanceKm.toLocaleString()} km
            </span>
            <span className="text-[11px] font-mono uppercase tracking-wider text-white/80">
              Direct Air Distance
            </span>
          </motion.div>

          {/* Card 2: Ranchi (Saizzu) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-4 p-5 sm:p-6 rounded-3xl bg-white/15 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-rose-400/25 shadow-xl text-left relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-400/30 font-bold">
                SAIZZU'S CITY
              </span>
              <span className="text-2xl">{ranchiWeather.icon}</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-1">
              {config.saizzuCity.name}
            </h3>
            <p className="font-mono text-xs text-amber-200 mb-3">Jharkhand, India</p>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <div>
                <span className="text-2xl sm:text-3xl font-mono font-bold text-white">
                  {ranchiWeather.temp}°C
                </span>
                <span className="block text-[11px] font-hand text-white/80">
                  {ranchiWeather.label}
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-white/90 font-bold block">{formattedTime}</span>
                <span className="text-[10px] font-mono text-white/60">IST (Local Time)</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Romantic Bottom Caption */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-6 px-5 py-2.5 rounded-full bg-white/10 dark:bg-slate-900/70 border border-white/20 text-xs sm:text-sm font-hand text-rose-100 flex items-center gap-2 shadow-sm"
        >
          <span>✨</span>
          <span>"{config.sweetCaption}"</span>
          <span>✨</span>
        </motion.div>
      </div>
    </section>
  );
}
