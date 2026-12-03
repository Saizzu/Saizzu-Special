import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

const KEY = 'saizzu_doodle_gallery';
const MAX_LOCAL = 30;

export function normalizeGalleryItem(raw) {
  if (!raw) return null;
  const imageData = raw.imageData || raw.src;
  if (typeof imageData !== 'string' || !imageData.startsWith('data:image/')) return null;

  const createdAt = raw.createdAt || (raw.ts ? new Date(raw.ts).toISOString() : new Date().toISOString());
  const ts = raw.ts || Date.parse(createdAt) || Date.now();

  return {
    id: String(raw.id || ts),
    imageData,
    src: imageData,
    caption: raw.caption || 'Drawn by Saizzu ✨',
    artist: raw.artist || 'Saizzu',
    createdAt,
    ts,
  };
}

export function mergeDrawings(primary = [], secondary = []) {
  const seen = new Set();
  const merged = [];
  for (const raw of [...primary, ...secondary]) {
    const item = normalizeGalleryItem(raw);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push(item);
  }
  return merged.slice(0, MAX_LOCAL);
}

export function loadLocalGallery() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY)) || [];
    return mergeDrawings(parsed);
  } catch {
    return [];
  }
}

export function persistLocalGallery(list) {
  let next = mergeDrawings(list);
  while (next.length) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    } catch {
      next = next.slice(0, -1);
    }
  }
  localStorage.removeItem(KEY);
  return [];
}

export function removeLocalFromGallery(id) {
  return persistLocalGallery(loadLocalGallery().filter((d) => String(d.id) !== String(id)));
}

const fmt = (createdAt, ts) => {
  const value = createdAt || ts || Date.now();
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

function Viewer({ item, onClose, onDelete }) {
  const src = item.imageData || item.src;
  const handleDownload = async () => {
    try {
      const res = await fetch(src);
      const blob = await res.blob();
      const file = new File([blob], `Saizzu-Sky-Doodle-${item.id}.jpg`, { type: blob.type || 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: item.caption || 'Our Sky Doodle ✨',
        });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
    const link = document.createElement('a');
    link.href = src;
    link.download = `Saizzu-Sky-Doodle-${item.id}.jpg`;
    link.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      data-testid="doodle-gallery-viewer"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.92, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-3xl p-4 sm:p-5 bg-stone-950/95 border border-rose-400/35 text-white shadow-2xl"
      >
        <img
          src={src}
          alt={item.caption || 'Saved sky doodle'}
          className="w-full rounded-2xl border border-rose-400/25 shadow-lg"
        />
        <div className="mt-3 text-left">
          <p className="font-hand text-xl text-amber-200 leading-snug">
            {item.caption || 'Drawn by Saizzu ✨'}
          </p>
          <p className="text-xs font-mono text-white/60 mt-1">
            By {item.artist || 'Saizzu'} • {fmt(item.createdAt, item.ts)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <button
            type="button"
            onClick={handleDownload}
            data-testid="doodle-gallery-viewer-download"
            className="flex-1 text-center px-3 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-sm font-medium transition-colors"
          >
            Download 📥
          </button>
          <button
            type="button"
            data-testid="doodle-gallery-viewer-delete"
            onClick={() => onDelete(item.id)}
            className="flex-1 px-3 py-2.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-sm font-medium transition-colors"
          >
            Delete 🗑️
          </button>
          <button
            type="button"
            data-testid="doodle-gallery-viewer-close"
            onClick={onClose}
            className="flex-1 px-3 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-sm font-medium transition-colors"
          >
            Close ✕
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const SLIDE_MS = 3800;

function Slideshow({ items, onClose }) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || items.length === 0) return undefined;
    const t = setTimeout(() => setIdx((i) => (i + 1) % items.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [idx, playing, items.length]);

  const item = items[idx % items.length];
  if (!item) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="doodle-slideshow"
      className="fixed inset-0 z-50 bg-[#050816]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 text-white"
    >
      <p className="font-hand text-2xl sm:text-3xl text-amber-200 mb-3">Our Sky, Note by Note ✨</p>
      <div className="relative w-full max-w-2xl aspect-[1/0.62] rounded-3xl overflow-hidden border border-rose-400/30 shadow-[0_0_60px_rgba(251,113,133,0.35)]">
        <AnimatePresence>
          <motion.img
            key={item.id}
            src={item.imageData || item.src}
            alt={item.caption || `Sky doodle ${idx + 1}`}
            data-testid="doodle-slideshow-image"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>
      </div>
      <p className="font-hand text-xl text-rose-200 mt-3">{item.caption || 'Drawn by Saizzu ✨'}</p>
      <p data-testid="doodle-slideshow-counter" className="text-xs font-mono text-white/60 mt-1">
        {idx + 1} / {items.length} • {item.artist || 'Saizzu'} • {fmt(item.createdAt, item.ts)}
      </p>
      <div className="flex gap-1.5 mt-3">
        {items.map((d, i) => (
          <button
            key={d.id}
            type="button"
            aria-label={`Go to doodle ${i + 1}`}
            onClick={() => setIdx(i)}
            className={`h-1.5 rounded-full transition-all ${i === idx ? 'w-6 bg-rose-400' : 'w-1.5 bg-white/30'}`}
          />
        ))}
      </div>
      <div className="flex gap-2 mt-5">
        <button
          type="button"
          data-testid="doodle-slideshow-prev"
          onClick={() => setIdx((i) => (i - 1 + items.length) % items.length)}
          className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-sm"
        >
          ◀
        </button>
        <button
          type="button"
          data-testid="doodle-slideshow-toggle"
          onClick={() => setPlaying((p) => !p)}
          className="px-5 py-2.5 rounded-xl bg-rose-500/80 hover:bg-rose-500 text-sm font-medium min-w-[96px]"
        >
          {playing ? 'Pause ❚❚' : 'Play ▶'}
        </button>
        <button
          type="button"
          data-testid="doodle-slideshow-next"
          onClick={() => setIdx((i) => (i + 1) % items.length)}
          className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-sm"
        >
          ▶
        </button>
        <button
          type="button"
          data-testid="doodle-slideshow-close"
          onClick={onClose}
          className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 text-sm"
        >
          Close ✕
        </button>
      </div>
    </motion.div>
  );
}

export default function DoodleGallery({
  items,
  loading,
  refreshing,
  storageMode,
  onRefresh,
  onDelete,
}) {
  const [open, setOpen] = useState(null);
  const [showSlides, setShowSlides] = useState(false);

  const handleDelete = async (id) => {
    await onDelete(id);
    setOpen(null);
  };

  return (
    <div
      data-testid="doodle-gallery"
      className="w-full mt-6 rounded-3xl p-4 sm:p-6 text-left bg-stone-950/75 backdrop-blur-md text-white dark:bg-slate-900/75 dark:text-rose-100 border border-white/20 dark:border-indigo-400/25 shadow-2xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-amber-200">
            Our Sky Memories Gallery 🌌
          </h3>
          <span
            data-testid="doodle-gallery-sync-badge"
            title={
              storageMode === 'local-fallback'
                ? 'Cloud env vars not set locally — using local browser fallback'
                : 'Synced in real time across Shaista & Mudassir devices'
            }
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/20 border border-sky-300/35 text-sky-200"
          >
            Synced Across Devices ☁️
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="doodle-gallery-refresh"
            onClick={onRefresh}
            disabled={refreshing}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-medium active:scale-95 transition-all disabled:opacity-60 flex items-center gap-1.5"
          >
            <span className={refreshing ? 'inline-block animate-spin' : ''}>🔄</span>
            <span>{refreshing ? 'Syncing...' : 'Refresh Gallery'}</span>
          </button>

          {items.length > 0 && (
            <button
              type="button"
              data-testid="doodle-gallery-slideshow"
              onClick={() => setShowSlides(true)}
              className="px-3 py-1.5 rounded-xl bg-rose-500/80 hover:bg-rose-500 text-white text-xs font-medium active:scale-95 transition-transform"
            >
              Play Slideshow ▶
            </button>
          )}
          <span data-testid="doodle-gallery-count" className="text-[11px] font-mono text-white/60">
            {items.length} saved
          </span>
        </div>
      </div>

      {loading && items.length === 0 ? (
        <div className="py-8 text-center text-sm text-white/70">
          Loading our shared midnight sky memories ✨...
        </div>
      ) : items.length === 0 ? (
        <p data-testid="doodle-gallery-empty" className="text-sm text-white/75 py-6 text-center">
          No doodles saved yet. Draw something magical above and tap “Save to Gallery ✨”
        </p>
      ) : (
        <div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
          data-testid="doodle-gallery-grid"
        >
          {items.map((d, i) => (
            <button
              key={d.id}
              type="button"
              data-testid={`doodle-gallery-item-${i}`}
              onClick={() => setOpen(d)}
              className="group text-left rounded-2xl overflow-hidden bg-black/35 border border-rose-400/25 hover:border-rose-300/70 hover:scale-[1.02] transition-all shadow-lg"
            >
              <div className="relative overflow-hidden aspect-[1/0.62] bg-[#070b19]">
                <img
                  src={d.imageData || d.src}
                  alt={d.caption || `Sky doodle ${i + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-2 bg-black/45">
                <p className="text-xs font-medium text-rose-100 truncate">
                  {d.caption || 'Drawn by Saizzu ✨'}
                </p>
                <p className="text-[10px] font-mono text-white/55 truncate mt-0.5">
                  {d.artist || 'Saizzu'} • {fmt(d.createdAt, d.ts)}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {createPortal(
        <AnimatePresence>
          {open && (
            <Viewer
              key="viewer"
              item={open}
              onClose={() => setOpen(null)}
              onDelete={handleDelete}
            />
          )}
          {showSlides && items.length > 0 && (
            <Slideshow
              key="slides"
              items={items}
              onClose={() => setShowSlides(false)}
            />
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
